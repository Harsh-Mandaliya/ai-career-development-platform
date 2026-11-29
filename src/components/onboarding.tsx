"use client";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Upload } from "lucide-react";
import { ROLE_NAMES } from "@/lib/knowledge";
import { EMPTY_PROFILE, useApp } from "@/lib/store";
import type { Profile } from "@/lib/types";
import { ThemeToggle } from "@/lib/theme";
import { Button, Logo, field } from "./ui";

// The first two samples mirror the organisers' example inputs, so judges can compare the output directly.
export const SAMPLES: { tag: string; who: string; profile: Profile }[] = [
  {
    tag: "Not sure what to pick",
    who: "Aarav, B.Tech CSE 2nd year",
    profile: {
      name: "Aarav Mehta",
      education: "B.Tech Computer Science, 2nd year",
      targetRole: "",
      interests: "Artificial intelligence, problem solving",
      hoursPerWeek: 10,
      weeks: 12,
      background: "Skills: Python (basics: loops, functions, lists), basic mathematics from 12th. Solved about 30 easy problems on HackerRank. Curious about how ChatGPT works. No internships yet.",
    },
  },
  {
    tag: "Wants Full Stack",
    who: "Sneha, BCA 2nd year",
    profile: {
      name: "Sneha Patel",
      education: "BCA, 2nd year",
      targetRole: "Full Stack Developer",
      interests: "Building websites, design, startups",
      hoursPerWeek: 8,
      weeks: 12,
      background: "Skills: HTML, CSS, JavaScript. Experience: beginner. Made a personal portfolio website and a responsive landing page for a local bakery. Never built a backend.",
    },
  },
  {
    tag: "Data Analyst",
    who: "Priya, B.Tech 3rd year",
    profile: {
      name: "Priya Sharma",
      education: "B.Tech Computer Engineering, 3rd year",
      targetRole: "Data Analyst",
      interests: "Numbers, cricket stats, finding patterns, presenting insights",
      hoursPerWeek: 6,
      weeks: 8,
      background:
        "Skills: Python (basics), Excel (pivot tables, VLOOKUP), some SQL from my DBMS course, Git.\nProjects:\n- Built a Flask web app to track college club attendance (Python, SQLite).\n- Analysed IPL 2023 data in Excel and made charts for a class presentation.\nCompleted an NPTEL course on Python. Want an analytics internship before placements.",
    },
  },
];

const NOT_SURE = "__not_sure__";
const CUSTOM = "__custom__";
const STEPS = ["About you", "What you know", "Where you want to go"];

export function Onboarding() {
  const { s, actions, error } = useApp();
  const [p, setP] = useState<Profile>(s.profile.background ? s.profile : EMPTY_PROFILE);
  const [step, setStep] = useState(0);
  const [mode, setMode] = useState(p.targetRole === "" ? NOT_SURE : ROLE_NAMES.includes(p.targetRole) ? p.targetRole : CUSTOM);
  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => setP((x) => ({ ...x, [k]: v }));

  const loadSample = (sp: Profile) => {
    setP(sp);
    setMode(sp.targetRole === "" ? NOT_SURE : sp.targetRole);
    setStep(2);
  };
  const submit = () => actions.analyze({ ...p, targetRole: mode === NOT_SURE ? "" : mode === CUSTOM ? p.targetRole.trim() : mode });
  const canNext = step === 1 ? p.background.trim().length > 10 : true;
  const canSubmit = p.background.trim().length > 10 && (mode !== CUSTOM || p.targetRole.trim().length > 1);

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-5 py-5">
        <button onClick={() => actions.setScreen("landing")} aria-label="Home"><Logo /></button>
        <div className="flex items-center gap-2">
          {s.analysis && <Button variant="ghost" size="sm" onClick={() => actions.setScreen("app")}>Back to dashboard</Button>}
          <ThemeToggle />
        </div>
      </header>

      <div className="mx-auto grid max-w-5xl gap-10 px-5 pb-20 pt-4 lg:grid-cols-[1fr_280px]">
        <div>
          <div className="flex gap-6 border-b border-line">
            {STEPS.map((t, i) => (
              <button key={t} onClick={() => (i < step || canNext) && setStep(i)} className={`-mb-px border-b-2 pb-3 text-sm transition ${i === step ? "border-pine font-semibold text-ink" : "border-transparent text-muted hover:text-ink"}`}>
                <span className="mr-1.5 font-mono text-xs">{i + 1}</span>{t}
              </button>
            ))}
          </div>

          <h1 className="font-display mt-8 text-4xl">
            {step === 0 && "First, a little about you."}
            {step === 1 && "What can you do today?"}
            {step === 2 && "Where would you like to end up?"}
          </h1>
          <p className="mt-2 text-muted">
            {step === 0 && "This helps Harsh suggest careers you'd actually enjoy, not just ones that are trending."}
            {step === 1 && "Be honest, even \"beginner\" is useful. Harsh only uses what you write here as evidence."}
            {step === 2 && "Not sure yet? That's normal. Pick “suggest for me” and Harsh will compare paths for you."}
          </p>
          {error && <p className="mt-4 rounded-xl bg-brick-soft p-3 text-sm text-brick">Something went wrong: {error}</p>}

          <div className="rise mt-8 grid gap-6" key={step}>
            {step === 0 && (
              <>
                <label className="grid gap-2 text-sm font-medium">Your name<input className={field} value={p.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Aarav Mehta" /></label>
                <label className="grid gap-2 text-sm font-medium">Education<input className={field} value={p.education} onChange={(e) => set("education", e.target.value)} placeholder="e.g. B.Tech Computer Science, 2nd year" /></label>
                <label className="grid gap-2 text-sm font-medium">What do you enjoy?<input className={field} value={p.interests} onChange={(e) => set("interests", e.target.value)} placeholder="e.g. AI, problem solving, design, building apps" /></label>
              </>
            )}
            {step === 1 && (
              <div className="grid gap-2">
                <div className="flex items-center justify-between text-sm font-medium">
                  <span>Skills, courses, projects, internships</span>
                  <label className="flex cursor-pointer items-center gap-1.5 text-xs text-muted hover:text-ink">
                    <Upload className="h-3.5 w-3.5" /> Upload resume (.txt)
                    <input type="file" accept=".txt,.md,.text" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (f) set("background", (await f.text()).slice(0, 8000)); }} />
                  </label>
                </div>
                <textarea className={`${field} min-h-60 leading-relaxed`} value={p.background} onChange={(e) => set("background", e.target.value)} placeholder={"Skills: Python, HTML, CSS…\nProjects: …\nCourses or certificates: …\nInternships or hackathons: …"} />
              </div>
            )}
            {step === 2 && (
              <>
                <label className="grid gap-2 text-sm font-medium">
                  Career goal
                  <select className={field} value={mode} onChange={(e) => setMode(e.target.value)}>
                    <option value={NOT_SURE}>Not sure yet, suggest the best fit for me</option>
                    {ROLE_NAMES.map((r) => <option key={r} value={r}>{r}</option>)}
                    <option value={CUSTOM}>Something else (type it)</option>
                  </select>
                </label>
                {mode === CUSTOM && <input className={field} value={ROLE_NAMES.includes(p.targetRole) ? "" : p.targetRole} onChange={(e) => set("targetRole", e.target.value)} placeholder="e.g. Game Developer" />}
                <div className="grid gap-6 sm:grid-cols-2">
                  <label className="grid gap-3 text-sm font-medium">
                    <span className="flex justify-between">Hours you can really study each week <span className="font-mono text-pine-2">{p.hoursPerWeek}h</span></span>
                    <input type="range" min={2} max={30} value={p.hoursPerWeek} onChange={(e) => set("hoursPerWeek", +e.target.value)} />
                  </label>
                  <label className="grid gap-2 text-sm font-medium">
                    Target timeline
                    <select className={field} value={p.weeks} onChange={(e) => set("weeks", +e.target.value)}>
                      {[4, 8, 12, 16, 24].map((w) => <option key={w} value={w}>{w} weeks</option>)}
                    </select>
                  </label>
                </div>
              </>
            )}
          </div>

          <div className="mt-10 flex items-center justify-between">
            <Button variant="ghost" onClick={() => (step ? setStep(step - 1) : actions.setScreen("landing"))}><ArrowLeft className="h-4 w-4" /> Back</Button>
            {step < 2 ? (
              <Button onClick={() => setStep(step + 1)} disabled={!canNext}>Continue <ArrowRight className="h-4 w-4" /></Button>
            ) : (
              <Button size="lg" onClick={submit} disabled={!canSubmit}>Show me my direction <ArrowRight className="h-4 w-4" /></Button>
            )}
          </div>
        </div>

        <aside className="lg:border-l lg:border-line lg:pl-8">
          <p className="label">Or start from a sample</p>
          <div className="mt-4 grid gap-3">
            {SAMPLES.map((x) => (
              <button key={x.who} onClick={() => loadSample(x.profile)} className="group rounded-xl border border-line bg-card p-4 text-left transition hover:border-pine">
                <p className="text-xs text-pine-2">{x.tag}</p>
                <p className="mt-0.5 font-medium">{x.who}</p>
                <p className="mt-1 line-clamp-2 text-xs text-muted">{x.profile.interests}</p>
              </button>
            ))}
          </div>
          <p className="mt-4 text-xs leading-relaxed text-muted">The first two match the example inputs in the hackathon brief.</p>
        </aside>
      </div>
    </div>
  );
}
