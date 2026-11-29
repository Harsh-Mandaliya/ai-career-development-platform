import { NextResponse } from "next/server";
import { NoProviderError, activeProvider, aiAnalyze, aiMentor, aiQuiz, aiRoadmap } from "@/lib/ai";
import { demoAnalyze, demoMentor, demoQuiz, demoRoadmap } from "@/lib/demo";

export const maxDuration = 60;

export async function GET() {
  return NextResponse.json({ provider: activeProvider() });
}

export async function POST(req: Request) {
  const { task, payload } = await req.json();

  // Each task has an AI path and an offline fallback, so the demo never breaks.
  const handlers: Record<string, { ai: () => Promise<{ data: unknown; source: string }>; demo: () => unknown }> = {
    analyze: { ai: () => aiAnalyze(payload.profile), demo: () => demoAnalyze(payload.profile) },
    quiz: { ai: () => aiQuiz(payload.role, payload.skills), demo: () => demoQuiz(payload.skills) },
    roadmap: { ai: () => aiRoadmap(payload.profile, payload.skills), demo: () => demoRoadmap(payload.profile, payload.skills) },
    mentor: { ai: () => aiMentor(payload.history, payload.context), demo: () => demoMentor(payload.history, payload.context) },
  };
  const h = handlers[task];
  if (!h) return NextResponse.json({ error: "Unknown task" }, { status: 400 });

  try {
    return NextResponse.json(await h.ai());
  } catch (e) {
    const note = e instanceof NoProviderError ? undefined : `AI unavailable (${(e as Error).message.slice(0, 120)}), so offline mode was used.`;
    if (note) console.error(`[ai:${task}]`, e);
    return NextResponse.json({ data: h.demo(), source: "demo", note });
  }
}
