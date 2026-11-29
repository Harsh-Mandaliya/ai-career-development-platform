import type { Project, ProjectStatus, Roadmap, Skill, TaskType } from "./types";

export const clamp = (n: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, Math.round(Number.isFinite(n) ? n : 0)));

/** Career readiness 0-100: how close each skill is to its target, weighted by importance. */
export function readiness(skills: Skill[]): number {
  const total = skills.reduce((s, k) => s + k.importance, 0);
  if (!total) return 0;
  const got = skills.reduce((s, k) => s + k.importance * Math.min(k.level / Math.max(k.target, 1), 1), 0);
  return clamp((got / total) * 100);
}

export const JOB_READY = 80;
export const INTERN_READY = 60;

export function stageOf(score: number): "Foundation" | "Internship-ready" | "Job-ready" {
  return score >= JOB_READY ? "Job-ready" : score >= INTERN_READY ? "Internship-ready" : "Foundation";
}

/** Gaps sorted by priority: importance x missing points. */
export function prioritizedGaps(skills: Skill[]) {
  return skills
    .map((s) => ({ ...s, gap: Math.max(s.target - s.level, 0), priority: s.importance * Math.max(s.target - s.level, 0) }))
    .filter((s) => s.gap > 0)
    .sort((a, b) => b.priority - a.priority);
}

/** Blend the AI estimate with the skill-check result; the test is weighted higher because it is evidence. */
export function applyQuiz(skills: Skill[], results: Record<string, { correct: number; total: number }>): Skill[] {
  return skills.map((s) => {
    const r = results[s.name];
    if (!r || !r.total) return s;
    const score = (r.correct / r.total) * 100;
    return { ...s, level: clamp(0.4 * s.level + 0.6 * score), verified: true, quizScore: clamp(score) };
  });
}

export const TASK_GAIN: Record<TaskType, number> = { learn: 5, practice: 8, project: 12 };
export const PROJECT_GAIN = 10;

/** Skill levels after counting completed roadmap tasks and finished portfolio projects. */
export function withProgress(
  skills: Skill[],
  roadmap: Roadmap | null,
  done: Record<string, string>,
  projects: Project[] = [],
  projectStatus: Record<string, ProjectStatus> = {},
): Skill[] {
  const boost: Record<string, number> = {};
  for (const p of roadmap?.phases ?? [])
    for (const t of p.tasks) if (done[t.id]) boost[t.skill] = (boost[t.skill] ?? 0) + TASK_GAIN[t.type];
  for (const pr of projects)
    if (projectStatus[pr.id] === "done") for (const s of pr.skills) boost[s] = (boost[s] ?? 0) + PROJECT_GAIN;
  return skills.map((s) => (boost[s.name] ? { ...s, level: clamp(s.level + boost[s.name]) } : s));
}

/**
 * Time-to-ready simulator. Assumes ~1.5 skill points per focused study hour
 * (a deliberately simple, explainable model) and finds the week in which readiness reaches the goal.
 */
export function forecastWeeks(skills: Skill[], hoursPerWeek: number, goal = JOB_READY, pointsPerHour = 1.5): number | null {
  if (readiness(skills) >= goal) return 0;
  let cur = skills.map((s) => ({ ...s }));
  for (let w = 1; w <= 104; w++) {
    let budget = hoursPerWeek * pointsPerHour;
    // spend effort on the highest-priority gaps first, as the roadmap does
    for (const g of prioritizedGaps(cur)) {
      if (budget <= 0) break;
      const add = Math.min(budget, g.gap);
      budget -= add;
      cur = cur.map((s) => (s.name === g.name ? { ...s, level: s.level + add } : s));
    }
    if (readiness(cur) >= goal) return w;
  }
  return null;
}

export function shuffle<T>(arr: T[], seed: number): T[] {
  const a = [...arr];
  let x = seed || 1;
  for (let i = a.length - 1; i > 0; i--) {
    x = (x * 9301 + 49297) % 233280;
    const j = Math.floor((x / 233280) * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Days in a row (ending today or yesterday) with at least one completed item. */
export function streak(dates: string[], today = new Date()): number {
  const days = new Set(dates.map((d) => d.slice(0, 10)));
  const day = (offset: number) => new Date(today.getTime() - offset * 86400000).toISOString().slice(0, 10);
  const start = days.has(day(0)) ? 0 : days.has(day(1)) ? 1 : -1;
  if (start < 0) return 0;
  let n = 0;
  while (days.has(day(start + n))) n++;
  return n;
}
