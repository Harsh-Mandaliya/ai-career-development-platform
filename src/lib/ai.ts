import Anthropic from "@anthropic-ai/sdk";
import { ROLES, ROLE_NAMES, SKILLS, findRole, resourcesFor } from "./knowledge";
import { clamp } from "./score";
import type { AISource, Analysis, ChatMessage, Importance, Profile, QuizQuestion, Roadmap, Skill, TaskType } from "./types";

const BASE_SYSTEM = `You are CareerPilot, an expert career coach for Indian college students.
You are honest, specific and encouraging. You never invent facts about the student: estimates must be based only on what they wrote.
Reply with a single valid JSON object only: no markdown fences, no text before or after.`;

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

async function callGemini(system: string, user: string): Promise<string> {
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY! },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: [{ text: user }] }],
      generationConfig: { responseMimeType: "application/json", temperature: 0.6 },
    }),
  });
  if (!r.ok) throw new Error(`Gemini error ${r.status}: ${(await r.text()).slice(0, 200)}`);
  const j = await r.json();
  return j.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("") ?? "";
}

async function generateJSON<T>(user: string, system = BASE_SYSTEM): Promise<{ data: T; source: AISource }> {
  const source = activeProvider();
  if (source === "demo") throw new NoProviderError("No AI key configured");
  const raw = source === "claude" ? await callClaude(system, user) : await callGemini(system, user);
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start < 0 || end < 0) throw new Error("AI did not return JSON");
  return { data: JSON.parse(raw.slice(start, end + 1)) as T, source };
}

// ---------- Tasks ----------

const asImportance = (n: unknown): Importance => (n === 3 || n === 2 || n === 1 ? n : 2);

export async function aiAnalyze(p: Profile) {
  const catalogRole = findRole(p.targetRole);
  const roleSpec = catalogRole
    ? JSON.stringify(ROLES[catalogRole].skills)
    : `Not in catalog. Define 6-8 required skills yourself. Prefer names from this list when they fit: ${Object.keys(SKILLS).join(", ")}.`;

  const prompt = `Analyse this student for the target role and suggest the best-fitting careers.

STUDENT PROFILE
Name: ${p.name || "Student"}
Education: ${p.education || "not given"}
Interests: ${p.interests || "not given"}
Target role: ${p.targetRole}
Background (resume / skills / projects):
"""${p.background.slice(0, 6000)}"""

REQUIRED SKILLS FOR TARGET ROLE (name, importance 1-3, target level 0-100):
${roleSpec}

CAREER CATALOG for matches: ${ROLE_NAMES.join(", ")}

Rules:
- "level" is 0-100, estimated ONLY from evidence in the profile. No evidence means 5-15. Coursework only is about 30. One project is about 45-55. Internships or several projects are 60-75. Never go above 80 without strong proof.
- "evidence" quotes or paraphrases what in the profile supports the level, in at most 15 words.
- "matches": the 3 best careers from the catalog for this student, with fit 0-100 and a one-sentence reason personalised to them.
- "summary": 2 sentences, direct and encouraging, naming the top gaps.
- "strengths": 2-4 short bullet strings.

Return JSON:
{"summary": string, "strengths": string[], "skills": [{"name": string, "importance": 1|2|3, "target": number, "level": number, "evidence": string}], "matches": [{"role": string, "fit": number, "why": string}]}`;

  const { data, source } = await generateJSON<Analysis>(prompt);
  const fromAI = new Map((data.skills ?? []).map((s) => [s.name.toLowerCase(), s]));
  const base = catalogRole ? ROLES[catalogRole].skills : (data.skills ?? []).slice(0, 8);
  const skills: Skill[] = base.map((s) => {
    const a = fromAI.get(s.name.toLowerCase());
    return {
      name: s.name,
      importance: asImportance(s.importance),
      target: clamp(s.target || 70),
      level: clamp(a?.level ?? 10),
      evidence: a?.evidence ?? "Not found in your profile yet.",
    };
  });
  const analysis: Analysis = {
    summary: String(data.summary ?? ""),
    strengths: (data.strengths ?? []).map(String).slice(0, 4),
    skills,
    matches: (data.matches ?? []).slice(0, 3).map((m) => ({ role: String(m.role), fit: clamp(m.fit), why: String(m.why) })),
  };
  return { data: analysis, source };
}

export async function aiQuiz(role: string, skills: Skill[]) {
  const pick = [...skills].sort((a, b) => b.importance - a.importance).slice(0, 5);
  const prompt = `Create an adaptive skill-check quiz for a student aiming to be a ${role}.
Skills to test (with the student's estimated level 0-100): ${JSON.stringify(pick.map((s) => ({ skill: s.name, level: s.level })))}

Rules:
- 2 multiple-choice questions per skill (${pick.length * 2} total), exactly 4 options each, one correct.
- Match difficulty to the level: below 30 tests basics, 30-60 tests applied scenarios, above 60 tests interview-level depth.
- Practical and unambiguous. Vary the position of the correct answer.
- "explanation" is one sentence that teaches the concept.

Return JSON: {"questions": [{"skill": string, "question": string, "options": [string, string, string, string], "answer": 0|1|2|3, "explanation": string}]}`;

  const { data, source } = await generateJSON<{ questions: QuizQuestion[] }>(prompt);
  const names = new Set(pick.map((s) => s.name));
  const questions = (data.questions ?? [])
    .filter((q) => names.has(q.skill) && Array.isArray(q.options) && q.options.length === 4 && q.answer >= 0 && q.answer < 4)
    .map((q, i) => ({ ...q, id: `q${i}` }));
  if (questions.length < 3) throw new Error("Quiz too short");
  return { data: questions, source };
}

export async function aiRoadmap(p: Profile, skills: Skill[]) {
  const gaps = skills
    .map((s) => ({ skill: s.name, level: s.level, target: s.target, importance: s.importance, verified: !!s.verified }))
    .sort((a, b) => b.importance * (b.target - b.level) - a.importance * (a.target - a.level));
  const catalog = Object.fromEntries(gaps.map((g) => [g.skill, resourcesFor(g.skill)]));
  const projects = ROLES[findRole(p.targetRole) ?? ""]?.projects ?? [];

  const prompt = `Build a personalised learning roadmap.
Student: ${p.name || "Student"}, ${p.education || "college student"}, target role: ${p.targetRole}.
Time available: ${p.hoursPerWeek} hours/week for ${p.weeks} weeks.
Skills, highest-priority gap first: ${JSON.stringify(gaps)}
Approved free resources per skill (you may ONLY use these URLs, copied exactly; leave "resource" out if none fits): ${JSON.stringify(catalog)}
Project ideas you can adapt: ${JSON.stringify(projects)}

Rules:
- 3-4 phases that together span exactly ${p.weeks} weeks. "weeks" looks like "Week 1-2".
- 3-5 tasks per phase. Each task: concrete, doable in the time available, type "learn", "practice" or "project", and tagged with exactly one skill name from the list.
- Put the largest high-importance gaps first. Skip skills already at target.
- Each phase from phase 2 onward has at least one "project" task. Projects should solve real problems for Indian students or users.
- The capstone is one portfolio project that proves job-readiness.

Return JSON: {"phases": [{"title": string, "weeks": string, "goal": string, "tasks": [{"title": string, "type": "learn"|"practice"|"project", "skill": string, "resource": {"title": string, "url": string}}]}], "capstone": {"title": string, "description": string}}`;

  const { data, source } = await generateJSON<Roadmap>(prompt);
  const allowed = new Map(Object.values(catalog).flat().map((r) => [r.url, r]));
  const skillNames = new Set(gaps.map((g) => g.skill));
  const types: TaskType[] = ["learn", "practice", "project"];
  const roadmap: Roadmap = {
    phases: (data.phases ?? []).slice(0, 4).map((ph, i) => ({
      title: String(ph.title),
      weeks: String(ph.weeks),
      goal: String(ph.goal),
      tasks: (ph.tasks ?? []).slice(0, 6).map((t, j) => {
        const skill = skillNames.has(t.skill) ? t.skill : gaps[0].skill;
        // Grounding guard: drop any URL that is not in our curated catalog.
        const resource = t.resource?.url && allowed.has(t.resource.url) ? allowed.get(t.resource.url) : t.type === "project" ? undefined : resourcesFor(skill)[0];
        return { id: `p${i}-t${j}`, title: String(t.title), type: types.includes(t.type) ? t.type : "learn", skill, resource };
      }),
    })),
    capstone: { title: String(data.capstone?.title ?? ""), description: String(data.capstone?.description ?? "") },
  };
  if (!roadmap.phases.length) throw new Error("Empty roadmap");
  return { data: roadmap, source };
}

export async function aiMentor(history: ChatMessage[], context: unknown) {
  const system = `You are CareerPilot Mentor, a warm, practical career mentor for Indian college students.
You know the student's live career data (JSON below). Use it: refer to their actual gaps, readiness score and next tasks.
Keep answers under 120 words, specific and actionable, in plain text with short lines or "-" bullets. No JSON.
Student data: ${JSON.stringify(context)}`;
  const transcript = history.slice(-8).map((m) => `${m.role === "user" ? "Student" : "Mentor"}: ${m.content}`).join("\n");
  const source = activeProvider();
  if (source === "demo") throw new NoProviderError("No AI key configured");
  const reply = source === "claude" ? await callClaude(system, transcript) : await callGemini(system.replace("No JSON.", "No JSON. Reply as {\"reply\": string}."), transcript);
  let text = reply;
  if (source === "gemini") {
    try { text = JSON.parse(reply).reply ?? reply; } catch { /* plain text */ }
  }
  return { data: text.trim(), source };
}
