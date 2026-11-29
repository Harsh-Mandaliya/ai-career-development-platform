import { describe, expect, it } from "vitest";
import { applyQuiz, forecastWeeks, prioritizedGaps, readiness, stageOf, streak, withProgress } from "@/lib/score";
import type { Roadmap, Skill } from "@/lib/types";

const sk = (name: string, level: number, target: number, importance: 1 | 2 | 3): Skill => ({ name, level, target, importance, evidence: "" });

describe("readiness", () => {
  it("is 100 when every skill meets its target", () => {
    expect(readiness([sk("A", 90, 80, 3), sk("B", 70, 70, 1)])).toBe(100);
  });
  it("weights important skills more", () => {
    const criticalMissing = readiness([sk("A", 0, 80, 3), sk("B", 80, 80, 1)]);
    const minorMissing = readiness([sk("A", 80, 80, 3), sk("B", 0, 80, 1)]);
    expect(criticalMissing).toBe(25);
    expect(minorMissing).toBe(75);
  });
  it("handles empty input", () => expect(readiness([])).toBe(0));
});

describe("stages", () => {
  it("maps scores to stages", () => {
    expect(stageOf(40)).toBe("Foundation");
    expect(stageOf(65)).toBe("Internship-ready");
    expect(stageOf(85)).toBe("Job-ready");
  });
});

describe("prioritizedGaps", () => {
  it("orders by importance x gap and drops met skills", () => {
    const g = prioritizedGaps([sk("Low", 10, 60, 1), sk("High", 40, 80, 3), sk("Done", 90, 80, 3)]);
    expect(g.map((x) => x.name)).toEqual(["High", "Low"]);
    expect(g[0].gap).toBe(40);
  });
});

describe("applyQuiz", () => {
  it("blends 40% estimate with 60% quiz and marks verified", () => {
    const [a, b] = applyQuiz([sk("A", 50, 80, 3), sk("B", 30, 70, 2)], { A: { correct: 2, total: 2 } });
    expect(a.level).toBe(80); // 0.4*50 + 0.6*100
    expect(a.verified).toBe(true);
    expect(a.quizScore).toBe(100);
    expect(b.verified).toBeUndefined();
  });
});

describe("withProgress", () => {
  const roadmap: Roadmap = {
    phases: [{ title: "P", weeks: "Weeks 1–2", focus: "", activity: "", milestone: "", tasks: [
      { id: "t1", title: "", type: "learn", skill: "A" },
      { id: "t2", title: "", type: "project", skill: "A" },
    ] }],
    capstone: { title: "", description: "" },
    hoursPerWeek: 10,
    weeks: 2,
  };
  it("raises skills for completed tasks and projects, capped at 100", () => {
    const base = [sk("A", 50, 80, 3), sk("B", 95, 80, 1)];
    const out = withProgress(base, roadmap, { t1: "2026-11-29", t2: "2026-11-29" }, [
      { id: "p", title: "", level: "Beginner", description: "", skills: ["A", "B"], steps: [], outcome: "" },
    ], { p: "done" });
    expect(out[0].level).toBe(50 + 5 + 12 + 10);
    expect(out[1].level).toBe(100);
  });
});

describe("forecastWeeks", () => {
  const skills = [sk("A", 20, 80, 3), sk("B", 40, 70, 2)];
  it("is faster with more study hours", () => {
    const slow = forecastWeeks(skills, 5)!;
    const fast = forecastWeeks(skills, 20)!;
    expect(fast).toBeLessThan(slow);
  });
  it("returns 0 when already ready", () => expect(forecastWeeks([sk("A", 90, 80, 3)], 5)).toBe(0));
});

describe("streak", () => {
  it("counts consecutive days ending today", () => {
    const today = new Date("2026-11-29T12:00:00Z");
    expect(streak(["2026-11-29T10:00:00Z", "2026-11-28T09:00:00Z", "2026-11-26T09:00:00Z"], today)).toBe(2);
    expect(streak([], today)).toBe(0);
  });
});
