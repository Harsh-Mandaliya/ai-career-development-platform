// Offline engine: keeps the app fully usable with no API key, and is the fallback if an AI call fails.
import { QUIZ_BANK, ROLES, ROLE_NAMES, SKILLS, findRole, learningRank, platformsFor, resourcesFor } from "./knowledge";
import { clamp, prioritizedGaps, readiness, shuffle, stageOf } from "./score";
import type {
  AnswerFeedback,
  Analysis,
  ChatMessage,
  OpportunityPack,
  Profile,
  Project,
  ProjectLevel,
  QuizQuestion,
  Roadmap,
  RoadmapPhase,
  RoadmapTask,
  Skill,
} from "./types";

const DEFAULT_ROLE = "Software Development Engineer";

function mentions(text: string, skill: string): number {
  const aliases = SKILLS[skill]?.aliases ?? [skill.toLowerCase()];
  return aliases.reduce((n, a) => {
    const re = new RegExp(`(^|[^a-z])${a.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z]|$)`, "g");
    return n + (text.match(re)?.length ?? 0);
  }, 0);
}

function estimate(text: string, skill: string): { level: number; evidence: string } {
  const m = mentions(text, skill);
  if (!m) return { level: 10, evidence: "Not found in your profile yet." };
  const project = /\b(projects?|built|developed|interned|internship at|hackathons?)\b/.test(text);
  return {
    level: clamp(30 + m * 9 + (project ? 6 : 0), 0, 72),
    evidence: `Mentioned ${m} time${m > 1 ? "s" : ""} in your profile${project ? ", with project work" : ""}.`,
  };
}

export function demoMatches(p: Profile) {
  const text = `${p.background} ${p.interests}`.toLowerCase();
  const interests = p.interests.toLowerCase();
  return ROLE_NAMES.map((r) => {
    const rs = ROLES[r].skills;
    const tot = rs.reduce((a, s) => a + s.importance, 0);
    const got = rs.reduce((a, s) => a + s.importance * Math.min(estimate(text, s.name).level / s.target, 1), 0);
    const hits = ROLES[r].interests.filter((k) => new RegExp(`(^|[^a-z])${k}([^a-z]|$)`).test(interests)).length;
    const interest = Math.min(hits * 12, 30);
    return { role: r, fit: clamp((got / tot) * 70 + interest), why: ROLES[r].description };
  }).sort((a, b) => b.fit - a.fit);
}

export function demoAnalyze(p: Profile): Analysis {
  const text = `${p.background} ${p.interests}`.toLowerCase();
  const matches = demoMatches(p).slice(0, 3);
  const roleName = findRole(p.targetRole) ?? matches[0]?.role ?? DEFAULT_ROLE;
  const skills: Skill[] = ROLES[roleName].skills.map((s) => ({ ...s, ...estimate(text, s.name) }));
  const have = skills.filter((s) => s.level >= 35).map((s) => s.name);
  return {
    role: roleName,
    summary: `${p.name || "You"} ${have.length ? `already ${p.name ? "has" : "have"} a base in ${have.join(", ")}` : "is starting close to zero, which is fine"}. To become ${/^[aeiou]/i.test(roleName) ? "an" : "a"} ${roleName}, focus first on ${prioritizedGaps(skills)
      .slice(0, 2)
      .map((g) => g.name)
      .join(" and ")}.`,
    strengths: have.length ? skills.filter((s) => s.level >= 35).map((s) => `${s.name}: ${s.evidence}`) : ["You've started planning early, and that is the hardest step."],
    skills,
    matches,
  };
}

export function demoQuiz(skills: Skill[]): QuizQuestion[] {
  const pick = [...skills].sort((a, b) => b.importance - a.importance).slice(0, 6);
  const out: QuizQuestion[] = [];
  pick.forEach((s, si) => {
    (QUIZ_BANK[s.name] ?? []).slice(0, s.importance === 3 ? 2 : 1).forEach((q, qi) => {
      const order = shuffle([0, 1, 2, 3], si * 7 + qi * 13 + 3);
      out.push({ id: `${si}-${qi}`, skill: s.name, question: q.question, options: order.map((i) => q.options[i]), answer: order.indexOf(q.answer), explanation: q.explanation });
    });
  });
  return out.slice(0, 10);
}

export function demoRoadmap(p: Profile, skills: Skill[]): Roadmap {
  const roleName = findRole(p.targetRole) ?? DEFAULT_ROLE;
  const gaps = prioritizedGaps(skills);
  const W = p.weeks || 8;
  const phaseCount = W >= 6 ? 4 : 3;
  const projects = ROLES[roleName].projects;
  const heavy = p.hoursPerWeek >= 10;

  // Core skills go in prerequisite order (foundations first), like a teacher would plan it.
  // Nice-to-have skills are folded into the final, hands-on phase.
  const core = (gaps.some((g) => g.importance >= 2) ? gaps.filter((g) => g.importance >= 2) : gaps.length ? gaps : skills).sort((a, b) => learningRank(a.name, roleName) - learningRank(b.name, roleName));
  const extra = gaps.filter((g) => g.importance < 2 && !core.includes(g));
  const learnPhases = phaseCount - 1;
  const chunks: Skill[][] = Array.from({ length: learnPhases }, (_, i) => core.slice(Math.floor((i * core.length) / learnPhases), Math.floor(((i + 1) * core.length) / learnPhases)));
  const titles = ["Foundations", "Core skills", "Applied skills"];
  const capstone = projects[0];

  const phases: RoadmapPhase[] = chunks.map((chunk, i) => {
    const names = chunk.map((c) => c.name);
    const tasks: RoadmapTask[] = chunk.flatMap((s, j) => {
      const res = resourcesFor(s.name);
      return [
        { id: `p${i}-${j}-l`, title: `Learn ${s.name} essentials (${heavy ? 4 : 2} hrs)`, type: "learn" as const, skill: s.name, resource: res[0] },
        { id: `p${i}-${j}-p`, title: `Practise ${s.name}: ${heavy ? 10 : 5} hands-on exercises`, type: "practice" as const, skill: s.name, resource: res[1] ?? res[0] },
      ];
    });
    if (i >= 1 && chunk.length) tasks.push({ id: `p${i}-proj`, title: `Mini project: ${projects[i % projects.length]}`, type: "project", skill: chunk[0].name });
    return {
      title: titles[i] ?? `Phase ${i + 1}`,
      weeks: "",
      focus: names.length ? names.join(" and ") : "Strengthen your base",
      activity: i === 0 ? `Practise ${names.join(" and ") || "core"} fundamentals` : `Apply ${names.join(" and ")} in a mini project`,
      milestone: names.length ? `You can explain and use ${names.join(" and ")} without a tutorial` : "Fundamentals revised",
      tasks,
    };
  });

  const finalSkill = (core[core.length - 1] ?? skills[0]).name;
  phases.push({
    title: "Practical application",
    weeks: "",
    focus: "Practical application",
    activity: "Build and document an end-to-end project",
    milestone: `"${capstone}" is live on GitHub with a README and demo video`,
    tasks: [
      { id: "pf-plan", title: `Plan your capstone: ${capstone}`, type: "project", skill: finalSkill },
      ...extra.map((s, j) => ({ id: `pf-x${j}`, title: `Use ${s.name} throughout the capstone`, type: "practice" as const, skill: s.name, resource: resourcesFor(s.name)[0] })),
      { id: "pf-build", title: "Build, test and deploy the capstone end to end", type: "project", skill: finalSkill },
      { id: "pf-doc", title: "Write the README, record a 2-minute demo, and share it on LinkedIn", type: "project", skill: (core[0] ?? skills[0]).name },
    ],
  });

  phases.forEach((ph, i) => {
    const start = Math.floor((i * W) / phases.length) + 1;
    const end = Math.max(start, Math.floor(((i + 1) * W) / phases.length));
    ph.weeks = start === end ? `Week ${start}` : `Weeks ${start}–${end}`;
  });

  return {
    phases,
    capstone: {
      title: capstone,
      description: `A portfolio-ready project that proves your ${core.slice(0, 3).map((f) => f.name).join(", ")} skills to recruiters. Put it on GitHub with a README and a short demo video.`,
    },
    hoursPerWeek: p.hoursPerWeek,
    weeks: W,
  };
}

export function demoProjects(p: Profile, skills: Skill[]): Project[] {
  const roleName = findRole(p.targetRole) ?? DEFAULT_ROLE;
  const gaps = prioritizedGaps(skills).map((g) => g.name);
  const pool = gaps.length ? gaps : skills.map((s) => s.name);
  const levels: ProjectLevel[] = ["Beginner", "Intermediate", "Advanced"];
  return ROLES[roleName].projects.slice(0, 3).map((title, i) => {
    const sk = pool.slice(i, i + 3).length ? pool.slice(i, i + 3) : pool.slice(0, 3);
    return {
      id: `proj-${i}`,
      title,
      level: levels[i],
      description: `A ${levels[i].toLowerCase()} ${roleName.toLowerCase()} project that solves a real problem and exercises ${sk.join(", ")}.`,
      skills: sk,
      steps: [
        "Define the problem and the users in 3–4 lines",
        `Collect data or set up the starter using ${sk[0]}`,
        `Build the core features with ${sk.join(", ")}`,
        "Test it with 3 real users or edge cases",
        "Deploy it, write a README with screenshots, and record a 1-minute demo",
      ],
      outcome: `Shows recruiters you can use ${sk.slice(0, 2).join(" and ")} from start to finish on a real problem.`,
    };
  });
}

export function demoOpportunities(p: Profile, skills: Skill[], projectsDone: number): OpportunityPack {
  const role = findRole(p.targetRole) ?? p.targetRole ?? DEFAULT_ROLE;
  const score = readiness(skills);
  const stage = stageOf(score);
  const top = [...skills].sort((a, b) => b.level - a.level);
  const gaps = prioritizedGaps(skills);
  return {
    stage,
    verdict:
      stage === "Job-ready"
        ? `At ${score}% you are ready to apply for ${role} roles. Start applying now and keep practising interviews.`
        : stage === "Internship-ready"
          ? `At ${score}% you're ready for ${role} internships. Apply now while you close ${gaps[0]?.name ?? "your last gaps"}.`
          : `At ${score}%, build your foundation first. Focus on ${gaps.slice(0, 2).map((g) => g.name).join(" and ")}, and join a hackathon to get real experience.`,
    checklist: [
      "Write a one-page resume with a skills section that matches the role",
      `Have ${Math.max(2 - projectsDone, 0) ? "at least 2 projects" : "your projects"} on GitHub, each with a README and demo`,
      "Make your LinkedIn headline and About section match your target role",
      `Solve 2 interview questions a day on ${gaps[0]?.name ?? top[0]?.name ?? "core skills"}`,
      "Do one mock interview a week with a friend or the coach below",
    ],
    resumeBullets: top.slice(0, 3).map((s) => `Applied ${s.name} to build a working solution, with results documented on GitHub (add your real number, e.g. "used by 50+ students")`),
    platforms: platformsFor(role).slice(0, 5).map((pl) => ({ name: pl.name, url: pl.url, why: pl.tags.includes("hackathon") ? "Hackathons and internships for students" : pl.tags.includes("internship") ? "Large number of student internships" : "Role listings and networking" })),
    questions: [...gaps.slice(0, 3), ...top.slice(0, 2)].slice(0, 5).map((s, i) => ({
      id: `iq${i}`,
      skill: s.name,
      question: i % 2 === 0 ? `Explain a core concept of ${s.name} and where you would use it in a real ${role} task.` : `Tell me about a time you used ${s.name}. What problem did it solve, and what would you do differently?`,
      hint: "Use STAR: Situation, Task, Action, Result. Be specific and give one number.",
    })),
  };
}

export function demoEvaluate(question: string, answer: string): AnswerFeedback {
  const words = answer.trim().split(/\s+/).filter(Boolean).length;
  const hasNumber = /\d/.test(answer);
  const hasExample = /project|built|i (did|made|used|led)|example|when i/i.test(answer);
  const score = clamp(2 + Math.min(words / 20, 4) + (hasNumber ? 2 : 0) + (hasExample ? 2 : 0), 0, 10);
  return {
    score,
    strengths: [words > 40 ? "Detailed answer" : "Concise answer", ...(hasExample ? ["Backed by a real example"] : []), ...(hasNumber ? ["Shows a measurable result"] : [])],
    improve: [
      ...(hasExample ? [] : ["Add a real example from a project or internship"]),
      ...(hasNumber ? [] : ["Give a number for the impact (time saved, users, accuracy)"]),
      ...(words < 40 ? ["Expand to 60–120 words using STAR structure"] : []),
    ].slice(0, 3),
    betterAnswer: `Start with a one-line definition, then a STAR story: the situation, what you had to do, what you did (tools you used), and the result with a number. Close with what you learnt. Question: "${question.slice(0, 80)}"`,
  };
}

export function demoMentor(history: ChatMessage[], ctx: { role: string; readiness: number; topGap?: string; nextTask?: string }): string {
  const q = (history.at(-1)?.content ?? "").toLowerCase();
  if (/intern|job|placement|apply/.test(q))
    return `At ${ctx.readiness}% readiness for ${ctx.role}, start applying for internships once you cross 60%. Before that:\n- finish one portfolio project\n- polish your GitHub\n- practise 2 mock interviews a week (try the Opportunities tab)`;
  if (/time|hour|busy|college|day/.test(q))
    return `Keep it small and daily: 60–90 minutes on weekdays, plus one longer build session at the weekend. Protect that slot like a class.\nYour very next step: "${ctx.nextTask ?? "open your roadmap"}".`;
  if (/project/.test(q))
    return `Pick a project that solves a real problem you see at college or in India. Recruiters love that.\n- Build it end to end\n- Deploy it\n- Write a clear README\nAim it at ${ctx.topGap ?? "your weakest skill"} so it closes a gap too. See the Projects tab for ideas.`;
  return `Your biggest gap right now is ${ctx.topGap ?? "consistency"}. Start there, because it carries the most weight for ${/^[aeiou]/i.test(ctx.role) ? "an" : "a"} ${ctx.role}.\nNext action: "${ctx.nextTask ?? "generate your roadmap"}".\nAsk me about projects, time management or internships.`;
}
