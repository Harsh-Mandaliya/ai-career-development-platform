import type { Roadmap, Skill, TaskType } from "./types";

export const clamp = (n: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, Math.round(n)));

/** Career readiness 0-100: how close each skill is to its target, weighted by importance. */
export function readiness(skills: Skill[]): number {
  const total = skills.reduce((s, k) => s + k.importance, 0);
  if (!total) return 0;
  const got = skills.reduce((s, k) => s + k.importance * Math.min(k.level / Math.max(k.target, 1), 1), 0);
  return clamp((got / total) * 100);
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

const GAIN: Record<TaskType, number> = { learn: 5, practice: 8, project: 12 };

/** Skill levels after counting completed roadmap tasks. */
export function withProgress(skills: Skill[], roadmap: Roadmap | null, done: Record<string, boolean>): Skill[] {
  if (!roadmap) return skills;
  const boost: Record<string, number> = {};
  for (const p of roadmap.phases)
    for (const t of p.tasks) if (done[t.id]) boost[t.skill] = (boost[t.skill] ?? 0) + GAIN[t.type];
  return skills.map((s) => (boost[s.name] ? { ...s, level: clamp(s.level + boost[s.name]) } : s));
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
