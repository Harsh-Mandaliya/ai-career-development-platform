// Offline engine: keeps the app fully usable with no API key (and is the fallback if the AI call fails).
import { QUIZ_BANK, ROLES, ROLE_NAMES, SKILLS, findRole, resourcesFor } from "./knowledge";
import { clamp, prioritizedGaps, shuffle } from "./score";
import type { Analysis, ChatMessage, Profile, QuizQuestion, Roadmap, RoadmapPhase, RoadmapTask, Skill } from "./types";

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
  const project = /project|built|developed|intern|hackathon/.test(text);
  return {
    level: clamp(30 + m * 9 + (project ? 6 : 0), 0, 72),
    evidence: `Mentioned ${m} time${m > 1 ? "s" : ""} in your profile${project ? ", with project work" : ""}.`,
  };
}

export function demoAnalyze(p: Profile): Analysis {
  const text = `${p.background} ${p.interests}`.toLowerCase();
  const roleName = findRole(p.targetRole) ?? "Software Development Engineer";
  const role = ROLES[roleName];
  const skills: Skill[] = role.skills.map((s) => ({ ...s, ...estimate(text, s.name) }));

  const matches = ROLE_NAMES.map((r) => {
    const rs = ROLES[r].skills;
    const tot = rs.reduce((a, s) => a + s.importance, 0);
    const got = rs.reduce((a, s) => a + s.importance * Math.min(estimate(text, s.name).level / s.target, 1), 0);
    const interest = p.interests && mentions(p.interests.toLowerCase(), rs[0].name) ? 8 : 0;
    return { role: r, fit: clamp((got / tot) * 100 + interest), why: ROLES[r].description };
  })
    .sort((a, b) => b.fit - a.fit)
    .slice(0, 3);

  const strengths = skills.filter((s) => s.level >= 45).map((s) => `${s.name}: ${s.evidence}`);
  return {
    summary: `${p.name || "You"} ${p.education ? `(${p.education}) ` : ""}already show${p.name ? "s" : ""} a base in ${
      skills.filter((s) => s.level >= 45).map((s) => s.name).join(", ") || "a few areas"
    }. To become a ${roleName}, the biggest gaps are ${prioritizedGaps(skills).slice(0, 2).map((g) => g.name).join(" and ")}.`,
    strengths: strengths.length ? strengths : ["Motivation to learn: you've started planning, which is the first step."],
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
      out.push({
        id: `${si}-${qi}`,
        skill: s.name,
        question: q.question,
        options: order.map((i) => q.options[i]),
        answer: order.indexOf(q.answer),
        explanation: q.explanation,
      });
    });
  });
  return out.slice(0, 10);
}

export function demoRoadmap(p: Profile, skills: Skill[]): Roadmap {
  const roleName = findRole(p.targetRole) ?? "Software Development Engineer";
  const gaps = prioritizedGaps(skills);
  const focus = gaps.length ? gaps : skills;
  const phaseCount = Math.min(4, Math.max(2, Math.ceil(focus.length / 2)));
  const titles = ["Foundations", "Core Skills", "Build & Apply", "Interview Ready"];
  const projects = ROLES[roleName].projects;

  const phases: RoadmapPhase[] = Array.from({ length: phaseCount }, (_, i) => {
    const chunk = focus.slice(i * 2, i * 2 + 2);
    const tasks: RoadmapTask[] = chunk.flatMap((s, j) => {
      const res = resourcesFor(s.name);
      return [
        { id: `p${i}-${j}-l`, title: `Learn ${s.name} essentials`, type: "learn" as const, skill: s.name, resource: res[0] },
        { id: `p${i}-${j}-p`, title: `Practice ${s.name}: 5 hands-on exercises`, type: "practice" as const, skill: s.name, resource: res[1] ?? res[0] },
      ];
    });
    if (i === phaseCount - 1 || i === 1) {
      tasks.push({
        id: `p${i}-proj`,
        title: `Mini project: ${projects[i % projects.length]}`,
        type: "project" as const,
        skill: (chunk[0] ?? focus[0]).name,
      });
    }
    const W = p.weeks || 8;
    const start = Math.floor((i * W) / phaseCount) + 1;
    const end = Math.max(start, Math.floor(((i + 1) * W) / phaseCount));
    return {
      title: titles[i],
      weeks: start === end ? `Week ${start}` : `Week ${start}-${end}`,
      goal: chunk.length ? `Raise ${chunk.map((c) => c.name).join(" & ")} toward role level.` : "Polish portfolio and prepare for interviews.",
      tasks,
    };
  });

  return {
    phases,
    capstone: {
      title: projects[0],
      description: `A portfolio-ready project that proves your ${focus.slice(0, 3).map((f) => f.name).join(", ")} skills to recruiters. Put it on GitHub with a README and a short demo video.`,
    },
  };
}

export function demoMentor(history: ChatMessage[], ctx: { role: string; readiness: number; topGap?: string; nextTask?: string }): string {
  const q = (history.at(-1)?.content ?? "").toLowerCase();
  if (/intern|job|placement|apply/.test(q))
    return `At ${ctx.readiness}% readiness for ${ctx.role}, start applying to internships once you cross ~60%. Before that: finish your capstone, polish your GitHub, and practise 2 mock interviews a week. Platforms to try: Internshala, LinkedIn, Unstop and college placement cells.`;
  if (/time|hour|busy|college/.test(q))
    return `Keep it small and daily: 60–90 minutes on weekdays and one longer build session at the weekend. Protect that slot like a class. Your very next step: "${ctx.nextTask ?? "open your roadmap"}".`;
  if (/project/.test(q))
    return `Pick a project that solves a real problem you see in college or in India. Recruiters love that. Build it end to end, deploy it, and write a clear README. Focus it on ${ctx.topGap ?? "your weakest skill"}, so it closes a gap as well.`;
  return `Your biggest gap right now is ${ctx.topGap ?? "consistency"}. Focus there first, because it carries the most weight for a ${ctx.role}. Next action: "${ctx.nextTask ?? "start Phase 1"}". Ask me about projects, time management, or internships.`;
}
