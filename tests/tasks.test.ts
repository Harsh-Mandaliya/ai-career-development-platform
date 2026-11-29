import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST, GET } from "@/app/api/ai/route";
import { themeBootScript, chartColors } from "@/lib/theme";
import type { AnswerFeedback, Analysis, OpportunityPack, Profile, Project, QuizQuestion, Roadmap } from "@/lib/types";

const profile: Profile = {
  name: "Sneha Patel",
  education: "BCA, 2nd year",
  targetRole: "Full Stack Developer",
  interests: "Building websites, design, startups",
  hoursPerWeek: 8,
  weeks: 12,
  background: "Skills: HTML, CSS, JavaScript. Made a portfolio website and a bakery landing page. Never built a backend.",
};

const call = async (body: unknown) => {
  const res = await POST(new Request("http://x/api/ai", { method: "POST", body: typeof body === "string" ? body : JSON.stringify(body) }));
  return { status: res.status, body: await res.json() };
};

beforeEach(() => {
  vi.stubEnv("ANTHROPIC_API_KEY", "");
  vi.stubEnv("GEMINI_API_KEY", "");
});

describe("every AI task works end to end in offline mode", () => {
  it("GET reports the active provider", async () => {
    expect(await (await GET()).json()).toEqual({ provider: "demo" });
  });

  it("quiz: valid questions with 4 options and a correct index", async () => {
    const { body: a } = await call({ task: "analyze", payload: { profile } });
    const { body } = await call({ task: "quiz", payload: { role: profile.targetRole, skills: (a.data as Analysis).skills } });
    const qs = body.data as QuizQuestion[];
    expect(qs.length).toBeGreaterThanOrEqual(3);
    const ids = new Set(qs.map((q) => q.id));
    expect(ids.size).toBe(qs.length);
    qs.forEach((q) => {
      expect(q.options).toHaveLength(4);
      expect(q.answer).toBeGreaterThanOrEqual(0);
      expect(q.answer).toBeLessThan(4);
      expect(q.explanation.length).toBeGreaterThan(5);
    });
    // answers are not always the first option
    expect(new Set(qs.map((q) => q.answer)).size).toBeGreaterThan(1);
  });

  it("roadmap: unique task ids, milestones, and every task tagged with a real skill", async () => {
    const { body: a } = await call({ task: "analyze", payload: { profile } });
    const skills = (a.data as Analysis).skills;
    const { body } = await call({ task: "roadmap", payload: { profile, skills } });
    const r = body.data as Roadmap;
    const tasks = r.phases.flatMap((p) => p.tasks);
    expect(new Set(tasks.map((t) => t.id)).size).toBe(tasks.length);
    const names = new Set(skills.map((s) => s.name));
    tasks.forEach((t) => expect(names.has(t.skill)).toBe(true));
    expect(r.hoursPerWeek).toBe(8);
    expect(r.weeks).toBe(12);
    // web skills in a sensible order: frontend first, databases after the backend
    const focus = r.phases.map((p) => p.focus).join(" | ");
    expect(focus.indexOf("React")).toBeLessThan(focus.indexOf("Node.js"));
    expect(r.phases[0].focus).not.toMatch(/SQL/);
  });

  it("projects: three levels, each with steps and real skills", async () => {
    const { body: a } = await call({ task: "analyze", payload: { profile } });
    const { body } = await call({ task: "projects", payload: { profile, skills: (a.data as Analysis).skills } });
    const ps = body.data as Project[];
    expect(ps.map((p) => p.level)).toEqual(["Beginner", "Intermediate", "Advanced"]);
    ps.forEach((p) => {
      expect(p.steps.length).toBeGreaterThanOrEqual(4);
      expect(p.skills.length).toBeGreaterThan(0);
    });
  });

  it("opportunities: stage, checklist, platforms with real links and interview questions", async () => {
    const { body: a } = await call({ task: "analyze", payload: { profile } });
    const { body } = await call({ task: "opportunities", payload: { profile, skills: (a.data as Analysis).skills, projectsDone: 0 } });
    const o = body.data as OpportunityPack;
    expect(["Foundation", "Internship-ready", "Job-ready"]).toContain(o.stage);
    expect(o.checklist.length).toBeGreaterThanOrEqual(3);
    expect(o.questions.length).toBeGreaterThanOrEqual(3);
    o.platforms.forEach((p) => expect(p.url).toMatch(/^https:\/\//));
  });

  it("evaluate: a detailed STAR answer scores higher than a vague one", async () => {
    const q = "Tell me about a project you built.";
    const weak = (await call({ task: "evaluate", payload: { role: "Full Stack Developer", question: q, answer: "I made a website." } })).body.data as AnswerFeedback;
    const strong = (
      await call({
        task: "evaluate",
        payload: {
          role: "Full Stack Developer",
          question: q,
          answer:
            "In my second year I built a landing page for a local bakery. The owner was losing orders on WhatsApp, so I made a responsive site with an order form in HTML, CSS and JavaScript. When I tested it with 10 customers, orders went up 30% in the first month, and I learnt to validate forms properly.",
        },
      })
    ).body.data as AnswerFeedback;
    expect(strong.score).toBeGreaterThan(weak.score);
    expect(weak.improve.length).toBeGreaterThan(0);
    expect(strong.score).toBeLessThanOrEqual(10);
  });

  it("mentor: replies using the student's context", async () => {
    const { body } = await call({
      task: "mentor",
      payload: { history: [{ role: "user", content: "What should I focus on?" }], context: { role: "Full Stack Developer", readiness: 32, topGap: "Node.js", nextTask: "Learn Node.js essentials" } },
    });
    expect(body.data).toMatch(/Node\.js/);
    expect(body.data).toMatch(/a Full Stack Developer/);
  });

  it("custom (non-catalogue) role still returns a usable analysis", async () => {
    const { status, body } = await call({ task: "analyze", payload: { profile: { ...profile, targetRole: "Game Developer" } } });
    expect(status).toBe(200);
    expect((body.data as Analysis).skills.length).toBeGreaterThan(0);
  });
});

describe("bad input never crashes the server", () => {
  it("invalid JSON → 400", async () => {
    expect((await call("{not json")).status).toBe(400);
  });
  it("missing task → 400", async () => {
    expect((await call({ payload: {} })).status).toBe(400);
  });
  it("missing payload → 400, not 500", async () => {
    expect((await call({ task: "analyze" })).status).toBe(400);
    expect((await call({ task: "roadmap", payload: {} })).status).toBe(400);
  });
});

describe("theme", () => {
  const run = (stored: string | null, prefersLight: boolean) => {
    const attrs: Record<string, string> = {};
    const fakeWindow = { matchMedia: () => ({ matches: prefersLight }) };
    const fakeDoc = { documentElement: { setAttribute: (k: string, v: string) => (attrs[k] = v) } };
    const fakeStorage = { getItem: () => stored };
    new Function("window", "document", "localStorage", themeBootScript)(fakeWindow, fakeDoc, fakeStorage);
    return attrs["data-theme"];
  };
  it("uses the saved choice first", () => {
    expect(run("light", false)).toBe("light");
    expect(run("dark", true)).toBe("dark");
  });
  it("falls back to the system preference", () => {
    expect(run(null, true)).toBe("light");
    expect(run(null, false)).toBe("dark");
  });
  it("ignores garbage in storage", () => expect(run("purple", false)).toBe("dark"));
  it("has a full chart palette for both themes", () => {
    for (const t of ["light", "dark"] as const) Object.values(chartColors(t)).forEach((c) => expect(c).toMatch(/^#[0-9a-f]{6}$/));
  });
});
