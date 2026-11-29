import Anthropic from "@anthropic-ai/sdk";
import { ROLES, ROLE_NAMES, SKILLS, findRole, platformsFor, resourcesFor } from "./knowledge";
import { clamp, readiness, stageOf } from "./score";
import type {
  AISource,
  Analysis,
  AnswerFeedback,
  ChatMessage,
  Importance,
  OpportunityPack,
  Profile,
  Project,
  ProjectLevel,
  QuizQuestion,
  Roadmap,
  Skill,
  TaskType,
} from "./types";

const BASE_SYSTEM = `You are Harsh, an expert career coach for Indian college students aiming at tech careers.
You are honest, specific and encouraging. Never invent facts about the student: base every judgement only on what they wrote.
Reply with one valid JSON object only. No markdown fences and no text before or after it.`;

export class NoProviderError extends Error {}

export function activeProvider(): AISource {
  if (process.env.ANTHROPIC_API_KEY) return "claude";
  if (process.env.GEMINI_API_KEY) return "gemini";
  return "demo";
}

async function callClaude(system: string, user: string): Promise<string> {
  const client = new Anthropic();
  const res = await client.beta.messages.create({
    model: process.env.ANTHROPIC_MODEL || "claude-opus-5-5",
    max_tokens: 16000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: (process.env.AI_EFFORT as "low" | "medium" | "high") || "low" },
    system,
    messages: [{ role: "user", content: user }],
  });
  if (res.stop_reason === "refusal") throw new Error("The model declined this request.");
  return res.content.map((b) => (b.type === "text" ? b.text : "")).join("");
}

// Tried in order. Google retires and rate-limits models often, so a busy (429/503),
// retired (404) or slow model just hands over to the next one.
// Lite models answer in ~3s (full Flash takes 15-25s), which matters for an interactive app.
export const GEMINI_MODELS = ["gemini-3.5-flash-lite", "gemini-flash-lite-latest", "gemini-3.5-flash"];
const GEMINI_BUDGET_MS = 50000; // stays under the 60s serverless limit
const GEMINI_ATTEMPT_MS = 25000;

async function callGemini(system: string, user: string, json = true): Promise<string> {
  const models = [...new Set([process.env.GEMINI_MODEL, ...GEMINI_MODELS].filter(Boolean) as string[])];
  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: system }] },
    contents: [{ role: "user", parts: [{ text: user }] }],
    generationConfig: { ...(json ? { responseMimeType: "application/json" } : {}), temperature: 0.6 },
  });
  let lastError = "no model tried";
  const deadline = Date.now() + GEMINI_BUDGET_MS;
  for (const model of models) {
    const left = deadline - Date.now();
    if (left < 3000) break;
    try {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY! },
        body,
        signal: AbortSignal.timeout(Math.min(GEMINI_ATTEMPT_MS, left)),
      });
      if (r.ok) {
        const j = await r.json();
        const text = j.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("") ?? "";
        if (text.trim()) return text;
        lastError = `${model}: empty response`;
        continue;
      }
      lastError = `${model}: HTTP ${r.status}`;
      // bad key or bad request: switching models will not help
      if (r.status === 400 || r.status === 401 || r.status === 403) throw new Error(`Gemini error ${r.status}: ${(await r.text()).slice(0, 160)}`);
    } catch (e) {
      if ((e as Error).message.startsWith("Gemini error")) throw e;
      lastError = `${model}: ${(e as Error).name === "TimeoutError" ? "timed out" : (e as Error).message}`;
    }
  }
  throw new Error(`All Gemini models unavailable (${lastError})`);
}

async function generateText(system: string, user: string, json: boolean): Promise<{ raw: string; source: AISource }> {
  const source = activeProvider();
  if (source === "demo") throw new NoProviderError("No AI key configured");
  const raw = source === "claude" ? await callClaude(system, user) : await callGemini(system, user, json);
  return { raw, source };
}

async function generateJSON<T>(user: string, system = BASE_SYSTEM): Promise<{ data: T; source: AISource }> {
  const { raw, source } = await generateText(system, user, true);
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start < 0 || end < 0) throw new Error("AI did not return JSON");
  return { data: JSON.parse(raw.slice(start, end + 1)) as T, source };
}

const asImportance = (n: unknown): Importance => (n === 3 || n === 2 || n === 1 ? n : 2);
const str = (v: unknown, max = 400) => String(v ?? "").slice(0, max);
const strs = (v: unknown, n: number) => (Array.isArray(v) ? v.map((x) => str(x)).filter(Boolean).slice(0, n) : []);

function profileBlock(p: Profile) {
  return `Name: ${p.name || "Student"}
Education: ${p.education || "not given"}
Interests: ${p.interests || "not given"}
Study time: ${p.hoursPerWeek} hours/week for ${p.weeks} weeks
Background (resume / skills / projects):
"""${p.background.slice(0, 6000)}"""`;
}

// ---------- 1-3. Discover careers, assess and analyse skills ----------

export async function aiAnalyze(p: Profile) {
  const catalogRole = findRole(p.targetRole);
  const catalog = ROLE_NAMES.map((r) => `- ${r}: ${ROLES[r].skills.map((s) => `${s.name}(imp ${s.importance}, target ${s.target})`).join(", ")}`).join("\n");
  const targetLine = catalogRole
    ? `Target role: ${catalogRole}`
    : p.targetRole
      ? `Target role (custom, not in catalog): ${p.targetRole}. Define 6-8 required skills for it. Prefer skill names from this list: ${Object.keys(SKILLS).join(", ")}.`
      : `Target role: NOT DECIDED. Choose the best-fitting role from the catalog for this student, put it in "role", and use that role's skills.`;

  const prompt = `Analyse this student for their target role and recommend the careers that fit them best.

STUDENT
${profileBlock(p)}
${targetLine}

CAREER CATALOG (role: required skills)
${catalog}

Rules:
- "skills" lists every required skill of the target role, with "level" from 0 to 100 estimated ONLY from evidence in the profile. No evidence = 5-15. Coursework only = about 30. One project = 45-55. Internship or several projects = 60-75. Never above 80 without strong proof.
- "evidence" (max 15 words) says what in the profile supports the level, or "No evidence yet".
- "matches": the 3 best catalog roles for this student (interests weigh as much as skills), each with fit 0-100 and one personalised sentence. A student who is unsure should get roles that fit their interests, e.g. interest in AI + Python + maths → AI/ML Engineer and Data Scientist.
- "summary": 2 sentences, direct and encouraging, naming the top gaps.
- "strengths": 2-4 short strings.

Return JSON: {"role": string, "summary": string, "strengths": string[], "skills": [{"name": string, "importance": 1|2|3, "target": number, "level": number, "evidence": string}], "matches": [{"role": string, "fit": number, "why": string}]}`;

  const { data, source } = await generateJSON<Analysis>(prompt);
  const role = catalogRole ?? (p.targetRole ? p.targetRole : findRole(str(data.role)) ?? findRole(str(data.matches?.[0]?.role)) ?? ROLE_NAMES[0]);
  const fromAI = new Map((data.skills ?? []).map((s) => [str(s.name).toLowerCase(), s]));
  const base = findRole(role) ? ROLES[findRole(role)!].skills : (data.skills ?? []).slice(0, 8);
  const skills: Skill[] = base.map((s) => {
    const a = fromAI.get(str(s.name).toLowerCase());
    return {
      name: str(s.name, 60),
      importance: asImportance(s.importance),
      target: clamp(s.target || 70),
      level: clamp(a?.level ?? 10),
      evidence: str(a?.evidence, 140) || "No evidence yet.",
    };
  });
  if (!skills.length) throw new Error("No skills returned");
  const analysis: Analysis = {
    role,
    summary: str(data.summary, 600),
    strengths: strs(data.strengths, 4),
    skills,
    matches: (data.matches ?? []).slice(0, 3).map((m) => ({ role: str(m.role, 60), fit: clamp(m.fit), why: str(m.why, 240) })),
  };
  return { data: analysis, source };
}

export async function aiQuiz(role: string, skills: Skill[]) {
  const pick = [...skills].sort((a, b) => b.importance - a.importance).slice(0, 5);
  const prompt = `Create an adaptive skill-check quiz for a student aiming to be a ${role}.
Skills to test (with the student's estimated level 0-100): ${JSON.stringify(pick.map((s) => ({ skill: s.name, level: s.level })))}

Rules:
- 2 multiple-choice questions per skill (${pick.length * 2} total), exactly 4 options, one correct.
- Match difficulty to the level: below 30 tests basics, 30-60 tests applied scenarios, above 60 tests interview-level depth.
- Practical and unambiguous. Vary the position of the correct answer.
- "explanation" is one sentence that teaches the concept.

Return JSON: {"questions": [{"skill": string, "question": string, "options": [string, string, string, string], "answer": 0|1|2|3, "explanation": string}]}`;

  const { data, source } = await generateJSON<{ questions: QuizQuestion[] }>(prompt);
  const names = new Set(pick.map((s) => s.name));
  const questions = (data.questions ?? [])
    .filter((q) => names.has(q.skill) && Array.isArray(q.options) && q.options.length === 4 && Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4)
    .map((q, i) => ({ id: `q${i}`, skill: q.skill, question: str(q.question), options: q.options.map((o) => str(o, 200)), answer: q.answer, explanation: str(q.explanation) }));
  if (questions.length < 3) throw new Error("Quiz too short");
  return { data: questions, source };
}

// ---------- 4. AI roadmap ----------

export async function aiRoadmap(p: Profile, skills: Skill[]) {
  const gaps = skills
    .map((s) => ({ skill: s.name, level: s.level, target: s.target, importance: s.importance, verified: !!s.verified }))
    .sort((a, b) => b.importance * (b.target - b.level) - a.importance * (a.target - a.level));
  const catalog = Object.fromEntries(gaps.map((g) => [g.skill, resourcesFor(g.skill)]));
  const projects = ROLES[findRole(p.targetRole) ?? ""]?.projects ?? [];

  const prompt = `Build a personalised learning roadmap that fits this student's real time.
STUDENT
${profileBlock(p)}
Target role: ${p.targetRole}
Skills, highest-priority gap first: ${JSON.stringify(gaps)}
Approved free resources per skill (use ONLY these URLs, copied exactly, or leave "resource" out): ${JSON.stringify(catalog)}
Project ideas you may adapt: ${JSON.stringify(projects)}

Rules:
- 4 phases (3 if under 6 weeks) covering exactly ${p.weeks} weeks without gaps. "weeks" looks like "Weeks 1–3".
- "focus" is the learning focus in 2-5 words. "activity" is the suggested activity in one short sentence.
- 3-5 tasks per phase, each doable in ${p.hoursPerWeek} hrs/week. Each task is "learn", "practice" or "project", tagged with exactly one skill name from the list.
- Order phases by prerequisites (foundations first, e.g. Python and maths before Machine Learning), then by gap size. Skip skills already at target.
- "milestone" is one sentence saying what the student can do or show when the phase is complete.
- Every phase from phase 2 has at least one "project" task. The last phase is practical application: build and document an end-to-end project.
- The capstone is one portfolio project, relevant to India, that proves job-readiness.

Return JSON: {"phases": [{"title": string, "weeks": string, "focus": string, "activity": string, "milestone": string, "tasks": [{"title": string, "type": "learn"|"practice"|"project", "skill": string, "resource": {"title": string, "url": string}}]}], "capstone": {"title": string, "description": string}}`;

  const { data, source } = await generateJSON<Roadmap>(prompt);
  const allowed = new Map(Object.values(catalog).flat().map((r) => [r.url, r]));
  const skillNames = new Set(gaps.map((g) => g.skill));
  const types: TaskType[] = ["learn", "practice", "project"];
  const roadmap: Roadmap = {
    phases: (data.phases ?? []).slice(0, 5).map((ph, i) => ({
      title: str(ph.title, 60),
      weeks: str(ph.weeks, 30),
      focus: str(ph.focus, 80),
      activity: str(ph.activity, 200),
      milestone: str(ph.milestone, 200) || `Phase ${i + 1} complete`,
      tasks: (ph.tasks ?? []).slice(0, 6).map((t, j) => {
        const skill = skillNames.has(t.skill) ? t.skill : gaps[0].skill;
        const type = types.includes(t.type) ? t.type : "learn";
        // Grounding guard: drop any URL that is not in the curated catalog.
        const resource = t.resource?.url && allowed.has(t.resource.url) ? allowed.get(t.resource.url) : type === "project" ? undefined : resourcesFor(skill)[0];
        return { id: `p${i}-t${j}`, title: str(t.title, 160), type, skill, resource };
      }),
    })),
    capstone: { title: str(data.capstone?.title, 120), description: str(data.capstone?.description, 500) },
    hoursPerWeek: p.hoursPerWeek,
    weeks: p.weeks,
  };
  if (!roadmap.phases.length) throw new Error("Empty roadmap");
  return { data: roadmap, source };
}

// ---------- 5. Practical projects ----------

export async function aiProjects(p: Profile, skills: Skill[]) {
  const gaps = [...skills].sort((a, b) => b.importance * (b.target - b.level) - a.importance * (a.target - a.level));
  const prompt = `Recommend 3 practical portfolio projects for this student. Make them exciting and relevant to India.
STUDENT
${profileBlock(p)}
Target role: ${p.targetRole}
Skills (level/target), biggest gap first: ${JSON.stringify(gaps.map((s) => ({ skill: s.name, level: s.level, target: s.target })))}

Rules:
- Exactly 3 projects: one "Beginner", one "Intermediate", one "Advanced".
- Each project mainly trains the student's biggest gaps. "skills" uses exact names from the list (2-4 skills).
- "steps": 4-6 concrete build steps. "outcome": one sentence on what it proves to a recruiter.
- Avoid clichés like a plain to-do app or calculator.

Return JSON: {"projects": [{"title": string, "level": "Beginner"|"Intermediate"|"Advanced", "description": string, "skills": string[], "steps": string[], "outcome": string}]}`;
  const { data, source } = await generateJSON<{ projects: Project[] }>(prompt);
  const names = new Set(skills.map((s) => s.name));
  const levels: ProjectLevel[] = ["Beginner", "Intermediate", "Advanced"];
  const projects: Project[] = (data.projects ?? []).slice(0, 3).map((pr, i) => ({
    id: `ai-proj-${i}-${Date.now().toString(36)}`,
    title: str(pr.title, 100),
    level: levels.includes(pr.level) ? pr.level : levels[i],
    description: str(pr.description, 400),
    skills: strs(pr.skills, 4).filter((s) => names.has(s)),
    steps: strs(pr.steps, 6),
    outcome: str(pr.outcome, 240),
  }));
  if (!projects.length) throw new Error("No projects");
  return { data: projects, source };
}

// ---------- 7. Prepare for opportunities ----------

export async function aiOpportunities(p: Profile, skills: Skill[], projectsDone: number) {
  const score = readiness(skills);
  const platforms = platformsFor(p.targetRole);
  const prompt = `Prepare this student for real opportunities: internships, jobs and hackathons.
STUDENT
${profileBlock(p)}
Target role: ${p.targetRole}
Readiness score: ${score}% (stage: ${stageOf(score)}). Portfolio projects completed in the app: ${projectsDone}
Skills: ${JSON.stringify(skills.map((s) => ({ skill: s.name, level: s.level, target: s.target, verified: !!s.verified })))}
Platforms you may recommend (use these exact names and URLs only): ${JSON.stringify(platforms.map(({ name, url }) => ({ name, url })))}

Return JSON:
{"verdict": string (2 sentences: what they can apply for now and what to fix first),
 "checklist": string[] (5 concrete prep actions for this week),
 "resumeBullets": string[] (3 strong resume bullets in action-verb + impact form, based ONLY on their real background; use [placeholders] for numbers they must fill in),
 "platforms": [{"name": string, "url": string, "why": string}] (3-5 from the list),
 "questions": [{"question": string, "skill": string, "hint": string}] (5 likely interview questions for this role at their level, mixing technical and behavioural)}`;
  const { data, source } = await generateJSON<OpportunityPack>(prompt);
  const allowed = new Map(platforms.map((pl) => [pl.url, pl]));
  const pack: OpportunityPack = {
    stage: stageOf(score),
    verdict: str(data.verdict, 500),
    checklist: strs(data.checklist, 6),
    resumeBullets: strs(data.resumeBullets, 4),
    platforms: (data.platforms ?? []).filter((pl) => allowed.has(pl.url)).slice(0, 5).map((pl) => ({ name: allowed.get(pl.url)!.name, url: pl.url, why: str(pl.why, 160) })),
    questions: (data.questions ?? []).slice(0, 6).map((q, i) => ({ id: `iq${i}`, question: str(q.question, 300), skill: str(q.skill, 60), hint: str(q.hint, 200) })),
  };
  if (!pack.platforms.length) pack.platforms = platforms.slice(0, 4).map((pl) => ({ name: pl.name, url: pl.url, why: "Good place to find student roles" }));
  if (!pack.questions.length) throw new Error("No interview questions");
  return { data: pack, source };
}

export async function aiEvaluate(role: string, question: string, answer: string) {
  const prompt = `You are a friendly but rigorous interviewer for a ${role} role. Evaluate a student's answer.
Question: ${question}
Answer: """${answer.slice(0, 3000)}"""
Score from 0 to 10 for correctness, structure (STAR for behavioural questions), specificity and impact.
Return JSON: {"score": number, "strengths": string[] (1-3), "improve": string[] (1-3, actionable), "betterAnswer": string (a model answer of 60-110 words that the student could adapt)}`;
  const { data, source } = await generateJSON<AnswerFeedback>(prompt);
  return {
    data: { score: Math.max(0, Math.min(10, Math.round(Number(data.score) || 0))), strengths: strs(data.strengths, 3), improve: strs(data.improve, 3), betterAnswer: str(data.betterAnswer, 900) },
    source,
  };
}

// ---------- AI mentor ----------

export async function aiMentor(history: ChatMessage[], context: unknown) {
  const system = `You are the Harsh career mentor, a warm, practical career mentor for Indian college students.
You can see the student's live career data (JSON below). Use it: refer to their actual gaps, readiness score, roadmap and next task.
Keep answers under 120 words, specific and actionable. Write plain text with short lines or "-" bullets. Never use JSON or markdown headings.
Student data: ${JSON.stringify(context)}`;
  const transcript = history
    .slice(-8)
    .map((m) => `${m.role === "user" ? "Student" : "Mentor"}: ${m.content}`)
    .join("\n");
  const { raw, source } = await generateText(system, `${transcript}\nMentor:`, false);
  return { data: raw.trim().replace(/^Mentor:\s*/i, ""), source };
}
