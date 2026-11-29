"use client";
import { useEffect, useMemo, useState } from "react";
import { Dashboard } from "@/components/dashboard";
import { AnalysisView, Landing, ProfileForm, QuizView, SAMPLE } from "@/components/steps";
import { Spinner } from "@/components/ui";
import { ROLE_NAMES } from "@/lib/knowledge";
import { applyQuiz, prioritizedGaps, readiness, withProgress } from "@/lib/score";
import type { AIResponse, AISource, Analysis, ChatMessage, Profile, QuizQuestion, Roadmap, Skill } from "@/lib/types";

type Step = "landing" | "profile" | "loading" | "analysis" | "quiz" | "dashboard";

interface State {
  step: Step;
  profile: Profile;
  analysis: Analysis | null;
  quiz: QuizQuestion[];
  baseSkills: Skill[];
  startScore: number;
  roadmap: Roadmap | null;
  done: Record<string, boolean>;
  chat: ChatMessage[];
}

const EMPTY: Profile = { name: "", education: "", targetRole: "", interests: "", hoursPerWeek: 8, weeks: 8, background: "" };
const INITIAL: State = { step: "landing", profile: EMPTY, analysis: null, quiz: [], baseSkills: [], startScore: 0, roadmap: null, done: {}, chat: [] };
const KEY = "careerpilot-v1";

async function callAI<T>(task: string, payload: unknown): Promise<AIResponse<T>> {
  const r = await fetch("/api/ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ task, payload }) });
  if (!r.ok) throw new Error(`Request failed (${r.status})`);
  return r.json();
}

export default function Home() {
  const [s, setS] = useState<State>(INITIAL);
  const [loadingLabel, setLoadingLabel] = useState("");
  const [provider, setProvider] = useState<AISource | null>(null);
  const [note, setNote] = useState<string | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) {
        const st = JSON.parse(saved) as State;
        setS({ ...st, step: st.step === "loading" || st.step === "quiz" ? (st.roadmap ? "dashboard" : st.analysis ? "analysis" : "profile") : st.step });
      }
    } catch { /* ignore */ }
    setHydrated(true);
    fetch("/api/ai").then((r) => r.json()).then((j) => setProvider(j.provider)).catch(() => setProvider("demo"));
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* ignore */ }
  }, [s, hydrated]);

  const update = (patch: Partial<State>) => setS((x) => ({ ...x, ...patch }));
  const track = (res: AIResponse<unknown>) => { setNote(res.note); setProvider(res.source); };

  async function run<T>(label: string, back: Step, fn: () => Promise<T>) {
    setError(null);
    setLoadingLabel(label);
    update({ step: "loading" });
    try {
      return await fn();
    } catch (e) {
      setError((e as Error).message);
      update({ step: back });
    }
  }

  async function analyze(profile: Profile) {
    await run("Analysing your profile…", "profile", async () => {
      let p = profile;
      if (!p.targetRole) {
        setLoadingLabel("Finding the careers that fit you best…");
        const first = await callAI<Analysis>("analyze", { profile: { ...p, targetRole: "Undecided: suggest the best fit" } });
        p = { ...p, targetRole: first.data.matches.find((m) => ROLE_NAMES.includes(m.role))?.role ?? ROLE_NAMES[0] };
        setLoadingLabel(`Mapping your skills for ${p.targetRole}…`);
      }
      const res = await callAI<Analysis>("analyze", { profile: p });
      track(res);
      setS((x) => ({ ...x, step: "analysis", profile: p, analysis: res.data, baseSkills: res.data.skills, startScore: readiness(res.data.skills), roadmap: null, done: {}, chat: [], quiz: [] }));
    });
  }

  async function startQuiz() {
    if (!s.analysis) return;
    await run("Generating your adaptive skill check…", s.roadmap ? "dashboard" : "analysis", async () => {
      const res = await callAI<QuizQuestion[]>("quiz", { role: s.profile.targetRole, skills: s.analysis!.skills });
      track(res);
      update({ step: "quiz", quiz: res.data });
    });
  }

  async function buildRoadmap(skills: Skill[]) {
    await run("Designing your personal roadmap…", "analysis", async () => {
      const res = await callAI<Roadmap>("roadmap", { profile: s.profile, skills });
      track(res);
      update({ step: "dashboard", baseSkills: skills, roadmap: res.data, done: {}, chat: [] });
    });
  }

  function finishQuiz(answers: Record<string, number>) {
    const results: Record<string, { correct: number; total: number }> = {};
    for (const q of s.quiz) {
      const r = (results[q.skill] ??= { correct: 0, total: 0 });
      r.total++;
      if (answers[q.id] === q.answer) r.correct++;
    }
    buildRoadmap(applyQuiz(s.analysis!.skills, results));
  }

  const liveSkills = useMemo(() => withProgress(s.baseSkills, s.roadmap, s.done), [s.baseSkills, s.roadmap, s.done]);

  async function ask(q: string) {
    const history: ChatMessage[] = [...s.chat, { role: "user", content: q }];
    update({ chat: history });
    setAsking(true);
    const tasks = s.roadmap?.phases.flatMap((p) => p.tasks) ?? [];
    const gaps = prioritizedGaps(liveSkills);
    const context = {
      name: s.profile.name,
      education: s.profile.education,
      role: s.profile.targetRole,
      hoursPerWeek: s.profile.hoursPerWeek,
      readiness: readiness(liveSkills),
      topGap: gaps[0]?.name,
      gaps: gaps.slice(0, 4).map((g) => ({ skill: g.name, level: g.level, target: g.target, verified: !!g.verified })),
      nextTask: tasks.find((t) => !s.done[t.id])?.title,
      tasksCompleted: tasks.filter((t) => s.done[t.id]).length,
      tasksTotal: tasks.length,
    };
    try {
      const res = await callAI<string>("mentor", { history, context });
      track(res);
      setS((x) => ({ ...x, chat: [...history, { role: "assistant", content: res.data }] }));
    } catch {
      setS((x) => ({ ...x, chat: [...history, { role: "assistant", content: "Sorry, I couldn't reach the mentor. Please try again." }] }));
    } finally {
      setAsking(false);
    }
  }

  const stepIndex = { landing: -1, profile: 0, loading: -1, analysis: 1, quiz: 2, dashboard: 3 }[s.step];
  const steps = ["Profile", "Analysis", "Skill check", "Roadmap"];
  const providerLabel = provider === "claude" ? "AI: Claude" : provider === "gemini" ? "AI: Gemini" : provider === "demo" ? "Offline demo mode" : "…";

  return (
    <div className="min-h-screen bg-slate-50 bg-[radial-gradient(ellipse_at_top,_#eef2ff,_transparent_60%)]">
      <header className="sticky top-0 z-10 border-b border-slate-200/70 bg-white/80 backdrop-blur print:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <button onClick={() => update({ step: "landing" })} className="flex items-center gap-2 font-extrabold text-slate-900">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-500 text-white">✦</span>
            CareerPilot<span className="text-indigo-600">AI</span>
          </button>
          <nav className="hidden items-center gap-1 md:flex">
            {steps.map((label, i) => (
              <span key={label} className={`rounded-full px-3 py-1 text-xs font-semibold ${i === stepIndex ? "bg-indigo-600 text-white" : i < stepIndex ? "bg-indigo-100 text-indigo-700" : "text-slate-400"}`}>
                {i + 1}. {label}
              </span>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <span className={`hidden rounded-full px-2.5 py-1 text-xs font-semibold sm:inline ${provider === "demo" ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-700"}`}>{providerLabel}</span>
            {s.step !== "landing" && (
              <button onClick={() => { setS({ ...INITIAL, step: "profile" }); setNote(undefined); }} className="text-xs font-semibold text-slate-500 hover:text-slate-800">Start over</button>
            )}
          </div>
        </div>
      </header>

      <main className="px-4 py-8 sm:py-10">
        {error && <div className="mx-auto mb-5 max-w-3xl rounded-xl bg-rose-50 p-3 text-sm text-rose-800">Something went wrong: {error}. Please try again.</div>}
        {note && <div className="mx-auto mb-5 max-w-3xl rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{note}</div>}

        {s.step === "landing" && (
          <Landing
            onStart={() => update({ step: s.roadmap ? "dashboard" : s.analysis ? "analysis" : "profile" })}
            onDemo={() => update({ step: "profile", profile: SAMPLE })}
          />
        )}
        {s.step === "profile" && <ProfileForm key={s.profile.name + s.profile.targetRole} initial={s.profile} onSubmit={analyze} />}
        {s.step === "loading" && <Spinner label={loadingLabel} />}
        {s.step === "analysis" && s.analysis && (
          <AnalysisView
            profile={s.profile}
            analysis={s.analysis}
            onSwitchRole={(role) => analyze({ ...s.profile, targetRole: role })}
            onQuiz={startQuiz}
            onSkip={() => buildRoadmap(s.analysis!.skills)}
          />
        )}
        {s.step === "quiz" && s.quiz.length > 0 && <QuizView questions={s.quiz} onFinish={finishQuiz} />}
        {s.step === "dashboard" && s.roadmap && (
          <Dashboard
            profile={s.profile}
            baseSkills={s.baseSkills}
            skills={liveSkills}
            startScore={s.startScore}
            roadmap={s.roadmap}
            done={s.done}
            onToggle={(id) => setS((x) => ({ ...x, done: { ...x.done, [id]: !x.done[id] } }))}
            chat={s.chat}
            onAsk={ask}
            asking={asking}
            onRetake={startQuiz}
            onEdit={() => update({ step: "profile" })}
          />
        )}
      </main>

      <footer className="pb-8 text-center text-xs text-slate-400 print:hidden">
        CareerPilot AI · Built for the Build Your Career AI Hackathon · Your data stays in your browser.
      </footer>
    </div>
  );
}
