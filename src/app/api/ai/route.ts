import { NextResponse } from "next/server";
import { NoProviderError, activeProvider, aiAnalyze, aiEvaluate, aiMentor, aiOpportunities, aiProjects, aiQuiz, aiRoadmap } from "@/lib/ai";
import { demoAnalyze, demoEvaluate, demoMentor, demoOpportunities, demoProjects, demoQuiz, demoRoadmap } from "@/lib/demo";

export const maxDuration = 60;

export async function GET() {
  return NextResponse.json({ provider: activeProvider() });
}

type Handler = { ai: () => Promise<{ data: unknown; source: string }>; demo: () => unknown };

export async function POST(req: Request) {
  let body: { task?: string; payload?: Record<string, never> };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const { task, payload: p = {} as Record<string, never> } = body;

  // Every task has an AI path and an offline fallback, so the product never breaks during a demo.
  const handlers: Record<string, Handler> = {
    analyze: { ai: () => aiAnalyze(p.profile), demo: () => demoAnalyze(p.profile) },
    quiz: { ai: () => aiQuiz(p.role, p.skills), demo: () => demoQuiz(p.skills) },
    roadmap: { ai: () => aiRoadmap(p.profile, p.skills), demo: () => demoRoadmap(p.profile, p.skills) },
    projects: { ai: () => aiProjects(p.profile, p.skills), demo: () => demoProjects(p.profile, p.skills) },
    opportunities: { ai: () => aiOpportunities(p.profile, p.skills, p.projectsDone), demo: () => demoOpportunities(p.profile, p.skills, p.projectsDone) },
    evaluate: { ai: () => aiEvaluate(p.role, p.question, p.answer), demo: () => demoEvaluate(p.question, p.answer) },
    mentor: { ai: () => aiMentor(p.history, p.context), demo: () => demoMentor(p.history, p.context) },
  };
  const h = task ? handlers[task] : undefined;
  if (!h) return NextResponse.json({ error: "Unknown task" }, { status: 400 });

  try {
    return NextResponse.json(await h.ai());
  } catch (e) {
    const note = e instanceof NoProviderError ? undefined : `The AI was unavailable (${(e as Error).message.slice(0, 120)}), so offline mode was used.`;
    if (note) console.error(`[ai:${task}]`, e);
    try {
      return NextResponse.json({ data: h.demo(), source: "demo", note });
    } catch (e2) {
      return NextResponse.json({ error: `Bad request: ${(e2 as Error).message}` }, { status: 400 });
    }
  }
}
