import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/ai/route";
import { SKILLS } from "@/lib/knowledge";
import type { Analysis, Profile, Roadmap } from "@/lib/types";

const profile: Profile = {
  name: "Aarav",
  education: "B.Tech CSE, 2nd year",
  targetRole: "",
  interests: "AI, problem solving",
  hoursPerWeek: 10,
  weeks: 12,
  background: "Skills: Python, basic maths. Built a small python quiz project.",
};

const call = async (task: string, payload: unknown) => {
  const res = await POST(new Request("http://x/api/ai", { method: "POST", body: JSON.stringify({ task, payload }) }));
  return { status: res.status, body: await res.json() };
};

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("/api/ai offline mode (no key)", () => {
  it("recommends AI/ML for the organisers' example 1 (interest AI, skills Python + maths, goal unsure)", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "");
    vi.stubEnv("GEMINI_API_KEY", "");
    const { body } = await call("analyze", { profile });
    const a = body.data as Analysis;
    expect(body.source).toBe("demo");
    expect(a.matches.slice(0, 2).map((m) => m.role).sort()).toEqual(["AI/ML Engineer", "Data Scientist"]);
    expect(a.role).toBe("AI/ML Engineer");
    expect(a.skills.map((s) => s.name)).toEqual(expect.arrayContaining(["Python", "Statistics", "Mathematics for ML", "Machine Learning"]));
  });

  it("matches the organisers' example 3 roadmap shape (AI/ML, 10 hrs/week, 12 weeks)", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "");
    vi.stubEnv("GEMINI_API_KEY", "");
    const p = { ...profile, targetRole: "AI/ML Engineer" };
    const { body: a } = await call("analyze", { profile: p });
    const { body } = await call("roadmap", { profile: p, skills: a.data.skills });
    const r = body.data as Roadmap;
    expect(r.phases.map((x) => x.weeks)).toEqual(["Weeks 1–3", "Weeks 4–6", "Weeks 7–9", "Weeks 10–12"]);
    expect(r.phases[0].focus).toMatch(/Python/);
    expect(r.phases[2].focus).toMatch(/Machine Learning/);
    expect(r.phases[3].focus).toBe("Practical application");
    r.phases.forEach((ph) => expect(ph.milestone.length).toBeGreaterThan(5));
  });

  it("finds backend + database gaps for the organisers' example 2 (Full Stack, HTML/CSS/JS)", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "");
    vi.stubEnv("GEMINI_API_KEY", "");
    const { body } = await call("analyze", { profile: { ...profile, targetRole: "Full Stack Developer", background: "Skills: HTML, CSS, JavaScript. Level: beginner." } });
    const a = body.data as Analysis;
    const weak = a.skills.filter((s) => s.level < 30).map((s) => s.name);
    expect(weak).toEqual(expect.arrayContaining(["Node.js", "SQL"]));
    const strong = a.skills.filter((s) => s.level >= 30).map((s) => s.name);
    expect(strong).toEqual(expect.arrayContaining(["HTML & CSS", "JavaScript"]));
  });

  it("builds a roadmap that spans exactly the requested weeks", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "");
    vi.stubEnv("GEMINI_API_KEY", "");
    const { body: a } = await call("analyze", { profile: { ...profile, targetRole: "AI/ML Engineer" } });
    const { body } = await call("roadmap", { profile: { ...profile, targetRole: "AI/ML Engineer" }, skills: a.data.skills });
    const r = body.data as Roadmap;
    expect(r.phases[0].weeks).toMatch(/^Weeks? 1/);
    expect(r.phases.at(-1)!.weeks).toMatch(/12$/);
  });

  it("rejects unknown tasks", async () => {
    expect((await call("nope", {})).status).toBe(400);
  });
});

describe("/api/ai grounding with a live provider", () => {
  it("drops hallucinated resource URLs returned by the model", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "");
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    const fake = {
      phases: [{ title: "P1", weeks: "Weeks 1–4", focus: "Python", activity: "Practise", tasks: [
        { title: "Learn Python", type: "learn", skill: "Python", resource: { title: "Fake", url: "https://totally-made-up.example/python" } },
        { title: "Official tutorial", type: "learn", skill: "Python", resource: { title: "Py", url: "https://docs.python.org/3/tutorial/" } },
      ] }],
      capstone: { title: "Cap", description: "Desc" },
    };
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(fake) }] } }] }), { status: 200 })));
    const skills = [{ name: "Python", level: 20, target: 80, importance: 3, evidence: "" }];
    const { body } = await call("roadmap", { profile: { ...profile, targetRole: "AI/ML Engineer" }, skills });
    const urls = (body.data as Roadmap).phases[0].tasks.map((t) => t.resource?.url);
    expect(body.source).toBe("gemini");
    expect(urls).not.toContain("https://totally-made-up.example/python");
    const allowed = new Set(SKILLS.Python.resources.map((r) => r.url));
    urls.forEach((u) => expect(allowed.has(u!)).toBe(true));
  });

  it("moves to the next Gemini model when one is busy or retired", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "");
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    vi.stubEnv("GEMINI_MODEL", "");
    const analysis = { role: "AI/ML Engineer", summary: "ok", strengths: ["a"], skills: [{ name: "Python", importance: 3, target: 80, level: 40, evidence: "quiz app" }], matches: [{ role: "AI/ML Engineer", fit: 80, why: "fits" }] };
    const urls: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        urls.push(url);
        if (urls.length === 1) return new Response("busy", { status: 503 });
        if (urls.length === 2) return new Response("retired", { status: 404 });
        return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(analysis) }] } }] }), { status: 200 });
      }),
    );
    const { body } = await call("analyze", { profile: { ...profile, targetRole: "AI/ML Engineer" } });
    expect(body.source).toBe("gemini");
    expect(urls).toHaveLength(3);
    expect(new Set(urls).size).toBe(3); // three different models were tried
  });

  it("falls back to offline mode with a note when the provider errors", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "");
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    vi.stubGlobal("fetch", vi.fn(async () => new Response("quota exceeded", { status: 429 })));
    const { body } = await call("analyze", { profile });
    expect(body.source).toBe("demo");
    expect(body.note).toMatch(/offline/);
  });
});
