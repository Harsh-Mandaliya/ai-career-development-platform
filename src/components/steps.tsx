"use client";
import { useState } from "react";
import { ROLE_NAMES } from "@/lib/knowledge";
import { readiness } from "@/lib/score";
import type { Analysis, Profile, QuizQuestion } from "@/lib/types";
import { Badge, Bar, Button, Card, Ring } from "./ui";

export const SAMPLE: Profile = {
  name: "Priya Sharma",
  education: "B.Tech Computer Engineering, 3rd year, Ahmedabad",
  targetRole: "Data Analyst",
  interests: "Numbers, cricket stats, finding patterns, presenting insights",
  hoursPerWeek: 8,
  weeks: 8,
  background: `Skills: Python (basics), Excel (pivot tables, VLOOKUP), some SQL from DBMS course, Git.
Projects:
- Built a Flask web app to track college club attendance (Python, SQLite).
- Analysed IPL 2023 data in Excel and made charts for a class presentation.
Achievements: Participated in a college hackathon; completed a NPTEL course on Python.
Want to get an internship in analytics before placements.`,
};

const NOT_SURE = "__not_sure__";

export function Landing({ onStart, onDemo }: { onStart: () => void; onDemo: () => void }) {
  const steps = [
    { n: "1", t: "Tell us about you", d: "Paste your resume or skills. Not sure what role you want? That's fine." },
    { n: "2", t: "AI skill analysis", d: "Matches you to careers and estimates each skill from your real evidence." },
    { n: "3", t: "Adaptive skill check", d: "A short AI-generated quiz verifies your level instead of trusting guesses." },
    { n: "4", t: "Personal roadmap", d: "Week-by-week plan with free resources, projects and an AI mentor." },
  ];
  return (
    <div className="mx-auto max-w-5xl">
      <section className="py-10 text-center sm:py-16">
        <Badge tone="indigo">AI-powered career development</Badge>
        <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl">
          From career confusion to a <span className="bg-gradient-to-r from-indigo-600 to-violet-500 bg-clip-text text-transparent">clear plan</span>.
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-600">
          CareerPilot answers the three questions every student has: <b>Where do I stand?</b> <b>What skills do I need?</b>{" "}
          <b>What should I do next?</b>
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button onClick={onStart} className="px-6 py-3 text-base">Start my career check →</Button>
          <Button onClick={onDemo} variant="soft" className="px-6 py-3 text-base">Try with a sample student</Button>
        </div>
      </section>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((s) => (
          <Card key={s.n}>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 font-bold text-white">{s.n}</div>
            <h3 className="mt-3 font-semibold text-slate-900">{s.t}</h3>
            <p className="mt-1 text-sm text-slate-600">{s.d}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function ProfileForm({ initial, onSubmit }: { initial: Profile; onSubmit: (p: Profile) => void }) {
  const [p, setP] = useState<Profile>(initial);
  const inCatalog = ROLE_NAMES.includes(p.targetRole);
  const [mode, setMode] = useState<string>(p.targetRole === "" ? NOT_SURE : inCatalog ? p.targetRole : "__custom__");
  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => setP((x) => ({ ...x, [k]: v }));
  const input = "w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

  async function onFile(f?: File) {
    if (!f) return;
    const text = await f.text();
    set("background", text.slice(0, 8000));
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Your profile</h2>
          <p className="text-slate-600">The more you share, the more personal the analysis.</p>
        </div>
        <Button variant="soft" onClick={() => { setP(SAMPLE); setMode(SAMPLE.targetRole); }}>Fill sample student</Button>
      </div>
      <Card>
        <form
          className="grid gap-5"
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit({ ...p, targetRole: mode === NOT_SURE ? "" : mode === "__custom__" ? p.targetRole : mode });
          }}
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm font-medium text-slate-700">
              Name
              <input className={input} value={p.name} onChange={(e) => set("name", e.target.value)} placeholder="Your name" />
            </label>
            <label className="grid gap-1.5 text-sm font-medium text-slate-700">
              Education
              <input className={input} value={p.education} onChange={(e) => set("education", e.target.value)} placeholder="e.g. BCA 2nd year" />
            </label>
          </div>
          <label className="grid gap-1.5 text-sm font-medium text-slate-700">
            Target career
            <select className={input} value={mode} onChange={(e) => setMode(e.target.value)}>
              <option value={NOT_SURE}>I&apos;m not sure yet: suggest the best fit for me</option>
              {ROLE_NAMES.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
              <option value="__custom__">Other (type your own)</option>
            </select>
          </label>
          {mode === "__custom__" && (
            <input className={input} value={inCatalog ? "" : p.targetRole} onChange={(e) => set("targetRole", e.target.value)} placeholder="e.g. Product Manager, Game Developer" required />
          )}
          <label className="grid gap-1.5 text-sm font-medium text-slate-700">
            Interests
            <input className={input} value={p.interests} onChange={(e) => set("interests", e.target.value)} placeholder="What do you enjoy? e.g. design, puzzles, building apps" />
          </label>
          <label className="grid gap-1.5 text-sm font-medium text-slate-700">
            <span className="flex flex-wrap items-center justify-between gap-2">
              Resume / skills / projects
              <span className="cursor-pointer rounded-lg bg-slate-100 px-2 py-1 text-xs text-slate-600 hover:bg-slate-200">
                <input type="file" accept=".txt,.md,.text" className="hidden" id="resume" onChange={(e) => onFile(e.target.files?.[0])} />
                <span onClick={() => document.getElementById("resume")?.click()}>Upload .txt</span>
              </span>
            </span>
            <textarea className={`${input} min-h-40`} value={p.background} onChange={(e) => set("background", e.target.value)} placeholder="Paste your resume, or list skills, courses, projects, internships…" required />
          </label>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm font-medium text-slate-700">
              Study time: <b className="text-indigo-700">{p.hoursPerWeek} hrs/week</b>
              <input type="range" min={2} max={30} value={p.hoursPerWeek} onChange={(e) => set("hoursPerWeek", +e.target.value)} className="accent-indigo-600" />
            </label>
            <label className="grid gap-1.5 text-sm font-medium text-slate-700">
              Roadmap length
              <select className={input} value={p.weeks} onChange={(e) => set("weeks", +e.target.value)}>
                {[4, 8, 12, 16].map((w) => (
                  <option key={w} value={w}>{w} weeks</option>
                ))}
              </select>
            </label>
          </div>
          <Button type="submit" className="py-3 text-base" disabled={!p.background.trim()}>Analyse my profile with AI →</Button>
        </form>
      </Card>
    </div>
  );
}

export function AnalysisView({
  profile,
  analysis,
  onSwitchRole,
  onQuiz,
  onSkip,
}: {
  profile: Profile;
  analysis: Analysis;
  onSwitchRole: (role: string) => void;
  onQuiz: () => void;
  onSkip: () => void;
}) {
  const score = readiness(analysis.skills);
  return (
    <div className="mx-auto grid max-w-5xl gap-5">
      <div>
        <Badge tone="indigo">Step 1: Where do I stand?</Badge>
        <h2 className="mt-2 text-2xl font-bold text-slate-900">Your AI career analysis</h2>
      </div>
      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="flex flex-col items-center justify-center text-center">
          <Ring value={score} label="estimated" />
          <p className="mt-3 text-sm text-slate-500">Readiness for</p>
          <p className="font-semibold text-slate-900">{profile.targetRole}</p>
        </Card>
        <Card className="lg:col-span-2">
          <h3 className="font-semibold text-slate-900">Summary</h3>
          <p className="mt-2 text-slate-700">{analysis.summary}</p>
          <h4 className="mt-4 text-sm font-semibold text-slate-900">Your strengths</h4>
          <ul className="mt-2 grid gap-1.5">
            {analysis.strengths.map((s, i) => (
              <li key={i} className="flex gap-2 text-sm text-slate-700"><span className="text-emerald-600">✓</span>{s}</li>
            ))}
          </ul>
        </Card>
      </div>

      <Card>
        <h3 className="font-semibold text-slate-900">Careers that fit you best</h3>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {analysis.matches.map((m) => {
            const active = m.role === profile.targetRole;
            return (
              <div key={m.role} className={`rounded-xl border p-4 ${active ? "border-indigo-500 bg-indigo-50" : "border-slate-200"}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900">{m.role}</span>
                  <Badge tone={m.fit >= 60 ? "emerald" : m.fit >= 35 ? "indigo" : "amber"}>{m.fit}% fit</Badge>
                </div>
                <p className="mt-2 text-sm text-slate-600">{m.why}</p>
                {active ? (
                  <p className="mt-3 text-xs font-semibold text-indigo-700">Your current target</p>
                ) : (
                  <button onClick={() => onSwitchRole(m.role)} className="mt-3 text-sm font-semibold text-indigo-700 hover:underline">Explore this path →</button>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold text-slate-900">Skills for {profile.targetRole}</h3>
          <span className="text-xs text-slate-500">Bar = your level · Black line = role target</span>
        </div>
        <div className="mt-4 grid gap-4">
          {analysis.skills.map((s) => (
            <div key={s.name}>
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-medium text-slate-800">
                  {s.name} {s.importance === 3 && <Badge tone="rose">Critical</Badge>}
                </span>
                <span className="text-slate-500">{s.level} / {s.target}</span>
              </div>
              <Bar value={s.level} target={s.target} />
              <p className="mt-1 text-xs text-slate-500">{s.evidence}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card className="flex flex-col items-center gap-4 bg-gradient-to-r from-indigo-600 to-violet-600 text-center text-white sm:flex-row sm:text-left">
        <div className="flex-1">
          <h3 className="text-lg font-bold">These are AI estimates. Let&apos;s verify them.</h3>
          <p className="text-indigo-100">Take a 2-minute adaptive quiz. Your test results count for more than the guesses.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={onSkip} className="text-white hover:bg-white/10">Skip</Button>
          <button onClick={onQuiz} className="rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-indigo-700 hover:bg-indigo-50">Start skill check →</button>
        </div>
      </Card>
    </div>
  );
}

export function QuizView({ questions, onFinish }: { questions: QuizQuestion[]; onFinish: (answers: Record<string, number>) => void }) {
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const q = questions[i];
  const chosen = answers[q.id];
  const answered = chosen !== undefined;
  const last = i === questions.length - 1;

  return (
    <div className="mx-auto max-w-2xl">
      <Badge tone="indigo">Step 2: Verify your skills</Badge>
      <div className="mt-3 flex items-center justify-between text-sm text-slate-500">
        <span>Question {i + 1} of {questions.length}</span>
        <Badge>{q.skill}</Badge>
      </div>
      <div className="mt-2 h-2 rounded-full bg-slate-100">
        <div className="h-2 rounded-full bg-indigo-600 transition-all" style={{ width: `${((i + (answered ? 1 : 0)) / questions.length) * 100}%` }} />
      </div>
      <Card className="mt-5">
        <h3 className="text-lg font-semibold text-slate-900">{q.question}</h3>
        <div className="mt-4 grid gap-2.5">
          {q.options.map((o, k) => {
            const isRight = k === q.answer;
            const style = !answered
              ? "border-slate-200 hover:border-indigo-400 hover:bg-indigo-50"
              : isRight
                ? "border-emerald-500 bg-emerald-50"
                : k === chosen
                  ? "border-rose-400 bg-rose-50"
                  : "border-slate-200 opacity-60";
            return (
              <button
                key={k}
                disabled={answered}
                onClick={() => setAnswers((a) => ({ ...a, [q.id]: k }))}
                className={`rounded-xl border-2 px-4 py-3 text-left text-sm font-medium text-slate-800 transition ${style}`}
              >
                <span className="mr-2 font-bold text-slate-400">{String.fromCharCode(65 + k)}.</span>
                {o}
              </button>
            );
          })}
        </div>
        {answered && (
          <div className={`mt-4 rounded-xl p-3 text-sm ${chosen === q.answer ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-900"}`}>
            <b>{chosen === q.answer ? "Correct! " : "Not quite. "}</b>
            {q.explanation}
          </div>
        )}
        <div className="mt-5 flex justify-end">
          <Button disabled={!answered} onClick={() => (last ? onFinish(answers) : setI(i + 1))}>
            {last ? "See my verified skills →" : "Next →"}
          </Button>
        </div>
      </Card>
    </div>
  );
}
