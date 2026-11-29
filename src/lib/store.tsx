"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { applyQuiz, prioritizedGaps, readiness, withProgress } from "./score";
import type {
  AIResponse,
  AISource,
  Analysis,
  AnswerFeedback,
  ChatMessage,
  HistoryPoint,
  OpportunityPack,
  Profile,
  Project,
  ProjectStatus,
  QuizQuestion,
  Roadmap,
  Skill,
} from "./types";

export type Section = "overview" | "careers" | "assessment" | "gaps" | "roadmap" | "projects" | "progress" | "opportunities";
export type Screen = "landing" | "onboarding" | "analyzing" | "app";

export interface AppState {
  screen: Screen;
  section: Section;
  profile: Profile;
  analysis: Analysis | null;
  baseSkills: Skill[]; // after the skill check (or AI estimates if skipped)
  startScore: number;
  quiz: QuizQuestion[];
  quizTaken: boolean;
  roadmap: Roadmap | null;
  done: Record<string, string>; // taskId -> ISO date completed
  projects: Project[];
  projectStatus: Record<string, ProjectStatus>;
  projectDates: Record<string, string>;
  opportunities: OpportunityPack | null;
  feedback: Record<string, AnswerFeedback>;
  history: HistoryPoint[];
  chat: ChatMessage[];
}

export const EMPTY_PROFILE: Profile = { name: "", education: "", targetRole: "", interests: "", hoursPerWeek: 10, weeks: 12, background: "" };

const INITIAL: AppState = {
  screen: "landing",
  section: "overview",
  profile: EMPTY_PROFILE,
  analysis: null,
  baseSkills: [],
  startScore: 0,
  quiz: [],
  quizTaken: false,
  roadmap: null,
  done: {},
  projects: [],
  projectStatus: {},
  projectDates: {},
  opportunities: null,
  feedback: {},
  history: [],
  chat: [],
};

const KEY = "disha-v1";

async function callAI<T>(task: string, payload: unknown): Promise<AIResponse<T>> {
  const r = await fetch("/api/ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ task, payload }) });
  if (!r.ok) throw new Error(`Request failed (${r.status})`);
  return r.json();
}

function useAppState() {
  const [s, setS] = useState<AppState>(INITIAL);
  const [hydrated, setHydrated] = useState(false);
  const [provider, setProvider] = useState<AISource | null>(null);
  const [note, setNote] = useState<string | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<Record<string, boolean>>({});
  const [progressLabel, setProgressLabel] = useState("");
  const lastLabel = useRef("Profile analysed");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) {
        const st = { ...INITIAL, ...(JSON.parse(saved) as AppState) };
        if (st.screen === "analyzing") st.screen = st.analysis ? "app" : "onboarding";
        setS(st);
      }
    } catch {
      /* storage unavailable: start fresh */
    }
    setHydrated(true);
    fetch("/api/ai")
      .then((r) => r.json())
      .then((j) => setProvider(j.provider))
      .catch(() => setProvider("demo"));
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(s));
    } catch {
      /* ignore quota / private mode */
    }
  }, [s, hydrated]);

  const skills = useMemo(() => withProgress(s.baseSkills, s.roadmap, s.done, s.projects, s.projectStatus), [s.baseSkills, s.roadmap, s.done, s.projects, s.projectStatus]);
  const score = readiness(skills);

  // Record a history point whenever the readiness score changes, for the Progress chart.
  useEffect(() => {
    if (!hydrated || !s.analysis) return;
    const last = s.history.at(-1);
    if (last && last.readiness === score) return;
    setS((x) => ({ ...x, history: [...x.history, { at: new Date().toISOString(), readiness: score, label: lastLabel.current }].slice(-60) }));
  }, [score, hydrated, s.analysis, s.history]);

  const patch = useCallback((p: Partial<AppState>) => setS((x) => ({ ...x, ...p })), []);
  const track = (res: AIResponse<unknown>) => {
    setNote(res.note);
    setProvider(res.source);
  };

  async function withBusy<T>(key: string, fn: () => Promise<T>): Promise<T | undefined> {
    setError(null);
    setBusy((b) => ({ ...b, [key]: true }));
    try {
      return await fn();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy((b) => ({ ...b, [key]: false }));
    }
  }

  async function analyze(profile: Profile, label = "Profile analysed") {
    setError(null);
    setProgressLabel(profile.targetRole ? `Mapping your skills for ${profile.targetRole}â€¦` : "Finding the careers that fit you bestâ€¦");
    patch({ screen: "analyzing" });
    try {
      const res = await callAI<Analysis>("analyze", { profile });
      track(res);
      lastLabel.current = label;
      const p = { ...profile, targetRole: res.data.role };
      setS((x) => ({
        ...x,
        screen: "app",
        section: "overview",
        profile: p,
        analysis: res.data,
        baseSkills: res.data.skills,
        startScore: readiness(res.data.skills),
        quiz: [],
        quizTaken: false,
        roadmap: null,
        done: {},
        projects: [],
        projectStatus: {},
        projectDates: {},
        opportunities: null,
        feedback: {},
        chat: [],
        history: label === "Profile analysed" ? [] : x.history,
      }));
    } catch (e) {
      setError((e as Error).message);
      patch({ screen: s.analysis ? "app" : "onboarding" });
    }
  }

  const actions = {
    go: (section: Section) => patch({ section, screen: "app" }),
    setScreen: (screen: Screen) => patch({ screen }),
    analyze,
    changeRole: (role: string) => analyze({ ...s.profile, targetRole: role }, `Switched to ${role}`),
    startQuiz: () =>
      withBusy("quiz", async () => {
        const res = await callAI<QuizQuestion[]>("quiz", { role: s.profile.targetRole, skills: s.analysis!.skills });
        track(res);
        patch({ quiz: res.data, section: "assessment" });
      }),
    submitQuiz: (answers: Record<string, number>) => {
      const results: Record<string, { correct: number; total: number }> = {};
      for (const q of s.quiz) {
        const r = (results[q.skill] ??= { correct: 0, total: 0 });
        r.total++;
        if (answers[q.id] === q.answer) r.correct++;
      }
      lastLabel.current = "Skill check completed";
      patch({ baseSkills: applyQuiz(s.analysis!.skills, results), quizTaken: true, quiz: [] });
    },
    cancelQuiz: () => patch({ quiz: [] }),
    generateRoadmap: (hoursPerWeek: number, weeks: number) =>
      withBusy("roadmap", async () => {
        const profile = { ...s.profile, hoursPerWeek, weeks };
        const res = await callAI<Roadmap>("roadmap", { profile, skills });
        track(res);
        lastLabel.current = "Roadmap generated";
        patch({ profile, roadmap: res.data, done: {}, section: "roadmap" });
      }),
    toggleTask: (id: string) => {
      lastLabel.current = s.done[id] ? "Task unticked" : "Task completed";
      setS((x) => {
        const done = { ...x.done };
        if (done[id]) delete done[id];
        else done[id] = new Date().toISOString();
        return { ...x, done };
      });
    },
    generateProjects: () =>
      withBusy("projects", async () => {
        const res = await callAI<Project[]>("projects", { profile: s.profile, skills });
        track(res);
        setS((x) => {
          const kept = x.projects.filter((p) => x.projectStatus[p.id]);
          return { ...x, projects: [...kept, ...res.data.filter((p) => !kept.some((k) => k.id === p.id))] };
        });
      }),
    setProjectStatus: (id: string, status: ProjectStatus | null) => {
      lastLabel.current = status === "done" ? "Project completed" : "Project updated";
      setS((x) => {
        const projectStatus = { ...x.projectStatus };
        const projectDates = { ...x.projectDates };
        if (status) projectStatus[id] = status;
        else delete projectStatus[id];
        if (status === "done") projectDates[id] = new Date().toISOString();
        return { ...x, projectStatus, projectDates };
      });
    },
    generateOpportunities: () =>
      withBusy("opportunities", async () => {
        const projectsDone = Object.values(s.projectStatus).filter((v) => v === "done").length;
        const res = await callAI<OpportunityPack>("opportunities", { profile: s.profile, skills, projectsDone });
        track(res);
        patch({ opportunities: res.data, feedback: {} });
      }),
    evaluate: (qid: string, question: string, answer: string) =>
      withBusy(`eval-${qid}`, async () => {
        const res = await callAI<AnswerFeedback>("evaluate", { role: s.profile.targetRole, question, answer });
        track(res);
        setS((x) => ({ ...x, feedback: { ...x.feedback, [qid]: res.data } }));
      }),
    ask: (q: string) =>
      withBusy("mentor", async () => {
        const history: ChatMessage[] = [...s.chat, { role: "user", content: q }];
        patch({ chat: history });
        const tasks = s.roadmap?.phases.flatMap((p) => p.tasks) ?? [];
        const gaps = prioritizedGaps(skills);
        const context = {
          name: s.profile.name,
          education: s.profile.education,
          role: s.profile.targetRole,
          hoursPerWeek: s.profile.hoursPerWeek,
          readiness: score,
          topGap: gaps[0]?.name,
          gaps: gaps.slice(0, 4).map((g) => ({ skill: g.name, level: g.level, target: g.target, verified: !!g.verified })),
          nextTask: tasks.find((t) => !s.done[t.id])?.title,
          tasksCompleted: tasks.filter((t) => s.done[t.id]).length,
          tasksTotal: tasks.length,
          projectsDone: Object.values(s.projectStatus).filter((v) => v === "done").length,
        };
        try {
          const res = await callAI<string>("mentor", { history, context });
          track(res);
          setS((x) => ({ ...x, chat: [...history, { role: "assistant", content: res.data }] }));
        } catch {
          setS((x) => ({ ...x, chat: [...history, { role: "assistant", content: "Sorry, I couldn't reach the mentor. Please try again." }] }));
        }
      }),
    reset: () => {
      setNote(undefined);
      setS({ ...INITIAL, screen: "onboarding" });
    },
    dismissNote: () => {
      setNote(undefined);
      setError(null);
    },
  };

  return { s, skills, score, provider, note, error, busy, progressLabel, hydrated, actions };
}

type Ctx = ReturnType<typeof useAppState>;
const AppCtx = createContext<Ctx | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const value = useAppState();
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

export function useApp() {
  const v = useContext(AppCtx);
  if (!v) throw new Error("useApp must be used inside AppProvider");
  return v;
}
