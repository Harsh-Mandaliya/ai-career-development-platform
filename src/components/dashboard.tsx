"use client";
import { useEffect, useRef, useState } from "react";
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Legend, Tooltip } from "recharts";
import { prioritizedGaps, readiness } from "@/lib/score";
import type { ChatMessage, Profile, Roadmap, Skill } from "@/lib/types";
import { Badge, Bar, Button, Card, Ring } from "./ui";

const TYPE_TONE = { learn: "indigo", practice: "amber", project: "emerald" } as const;

export function Dashboard({
  profile,
  baseSkills,
  skills,
  startScore,
  roadmap,
  done,
  onToggle,
  chat,
  onAsk,
  asking,
  onRetake,
  onEdit,
}: {
  profile: Profile;
  baseSkills: Skill[];
  skills: Skill[];
  startScore: number;
  roadmap: Roadmap;
  done: Record<string, boolean>;
  onToggle: (id: string) => void;
  chat: ChatMessage[];
  onAsk: (q: string) => void;
  asking: boolean;
  onRetake: () => void;
  onEdit: () => void;
}) {
  const score = readiness(skills);
  const verifiedScore = readiness(baseSkills);
  const gaps = prioritizedGaps(skills);
  const allTasks = roadmap.phases.flatMap((p) => p.tasks);
  const completed = allTasks.filter((t) => done[t.id]).length;
  const next = allTasks.find((t) => !done[t.id]);
  const radar = skills.map((s) => ({ skill: s.name.length > 14 ? s.name.slice(0, 13) + "…" : s.name, You: s.level, Target: s.target }));

  return (
    <div className="mx-auto grid max-w-6xl gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Badge tone="indigo">Your career command centre</Badge>
          <h2 className="mt-2 text-2xl font-bold text-slate-900">
            {profile.name ? `${profile.name.split(" ")[0]}'s` : "Your"} path to {profile.targetRole}
          </h2>
        </div>
        <div className="flex flex-wrap gap-2 print:hidden">
          <Button variant="ghost" onClick={onEdit}>Edit profile</Button>
          <Button variant="soft" onClick={onRetake}>Retake skill check</Button>
          <Button variant="soft" onClick={() => window.print()}>Export PDF</Button>
        </div>
      </div>

      {/* Where do I stand */}
      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="flex flex-col items-center text-center">
          <h3 className="mb-3 self-start font-semibold text-slate-900">Career readiness</h3>
          <Ring value={score} size={160} label="job-ready" />
          <div className="mt-4 flex gap-6 text-sm">
            <div><div className="font-bold text-slate-900">{startScore}%</div><div className="text-slate-500">at start</div></div>
            <div><div className="font-bold text-slate-900">{verifiedScore}%</div><div className="text-slate-500">after quiz</div></div>
            <div><div className="font-bold text-emerald-600">+{Math.max(score - verifiedScore, 0)}%</div><div className="text-slate-500">from tasks</div></div>
          </div>
        </Card>
        <Card className="lg:col-span-2">
          <h3 className="font-semibold text-slate-900">Skill radar: you vs. role target</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radar} outerRadius="72%">
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="skill" tick={{ fontSize: 11, fill: "#475569" }} />
                <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                <Radar name="Target" dataKey="Target" stroke="#94a3b8" fill="#94a3b8" fillOpacity={0.15} />
                <Radar name="You" dataKey="You" stroke="#4f46e5" fill="#6366f1" fillOpacity={0.45} />
                <Legend />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Next action + gaps */}
      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="bg-gradient-to-br from-indigo-600 to-violet-600 text-white">
          <p className="text-sm font-semibold text-indigo-100">⚡ Your next best action</p>
          {next ? (
            <>
              <p className="mt-2 text-lg font-bold">{next.title}</p>
              <p className="mt-1 text-sm text-indigo-100">Builds {next.skill}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {next.resource && (
                  <a href={next.resource.url} target="_blank" rel="noreferrer" className="rounded-lg bg-white/15 px-3 py-1.5 text-sm font-semibold hover:bg-white/25">Open resource ↗</a>
                )}
                <button onClick={() => onToggle(next.id)} className="rounded-lg bg-white px-3 py-1.5 text-sm font-bold text-indigo-700">Mark done ✓</button>
              </div>
            </>
          ) : (
            <p className="mt-2 text-lg font-bold">🎉 Roadmap complete! Build your capstone and start applying.</p>
          )}
          <div className="mt-5">
            <div className="flex justify-between text-xs text-indigo-100"><span>Progress</span><span>{completed}/{allTasks.length} tasks</span></div>
            <div className="mt-1 h-2 rounded-full bg-white/20"><div className="h-2 rounded-full bg-white transition-all" style={{ width: `${(completed / Math.max(allTasks.length, 1)) * 100}%` }} /></div>
          </div>
        </Card>
        <Card className="lg:col-span-2">
          <h3 className="font-semibold text-slate-900">Skill gaps, in priority order</h3>
          {gaps.length === 0 ? (
            <p className="mt-3 text-emerald-700">You meet the target for every skill. Time to apply!</p>
          ) : (
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {gaps.slice(0, 6).map((g, i) => (
                <div key={g.name} className="rounded-xl border border-slate-200 p-3">
                  <div className="mb-1.5 flex items-center justify-between gap-2 text-sm">
                    <span className="font-medium text-slate-800">{i + 1}. {g.name}</span>
                    <span className="flex items-center gap-1">
                      {g.verified && <Badge tone="emerald">verified</Badge>}
                      <span className="text-xs text-rose-600">−{g.gap}</span>
                    </span>
                  </div>
                  <Bar value={g.level} target={g.target} />
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Roadmap */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold text-slate-900">Your {profile.weeks}-week learning roadmap</h3>
          <span className="text-xs text-slate-500">{profile.hoursPerWeek} hrs/week · tick tasks to grow your score</span>
        </div>
        <ol className="mt-5 grid gap-6 border-l-2 border-indigo-100 pl-5">
          {roadmap.phases.map((ph, i) => (
            <li key={i} className="relative">
              <span className="absolute -left-[31px] flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white">{i + 1}</span>
              <div className="flex flex-wrap items-center gap-2">
                <h4 className="font-semibold text-slate-900">{ph.title}</h4>
                <Badge>{ph.weeks}</Badge>
              </div>
              <p className="mt-0.5 text-sm text-slate-600">{ph.goal}</p>
              <ul className="mt-3 grid gap-2">
                {ph.tasks.map((t) => (
                  <li key={t.id} className={`flex items-start gap-3 rounded-xl border p-3 transition ${done[t.id] ? "border-emerald-200 bg-emerald-50/60" : "border-slate-200"}`}>
                    <input type="checkbox" checked={!!done[t.id]} onChange={() => onToggle(t.id)} className="mt-0.5 h-4 w-4 accent-emerald-600" />
                    <div className="min-w-0 flex-1">
                      <p className={`text-sm font-medium ${done[t.id] ? "text-slate-500 line-through" : "text-slate-800"}`}>{t.title}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                        <Badge tone={TYPE_TONE[t.type]}>{t.type}</Badge>
                        <span className="text-slate-500">{t.skill}</span>
                        {t.resource && (
                          <a href={t.resource.url} target="_blank" rel="noreferrer" className="truncate font-medium text-indigo-700 hover:underline">{t.resource.title} ↗</a>
                        )}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
        {roadmap.capstone.title && (
          <div className="mt-6 rounded-xl border-2 border-dashed border-emerald-300 bg-emerald-50 p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">🏆 Capstone portfolio project</p>
            <p className="mt-1 font-semibold text-slate-900">{roadmap.capstone.title}</p>
            <p className="mt-1 text-sm text-slate-700">{roadmap.capstone.description}</p>
          </div>
        )}
      </Card>

      <Mentor chat={chat} onAsk={onAsk} asking={asking} />
    </div>
  );
}

function Mentor({ chat, onAsk, asking }: { chat: ChatMessage[]; onAsk: (q: string) => void; asking: boolean }) {
  const [q, setQ] = useState("");
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    box.current?.scrollTo({ top: box.current.scrollHeight, behavior: "smooth" });
  }, [chat, asking]);
  const suggestions = ["What should I focus on this week?", "Which project will impress recruiters?", "When should I apply for internships?", "I only have 1 hour a day. Help me plan."];
  const send = (text: string) => {
    if (!text.trim() || asking) return;
    onAsk(text.trim());
    setQ("");
  };
  return (
    <Card className="print:hidden">
      <h3 className="font-semibold text-slate-900">💬 AI career mentor</h3>
      <p className="text-sm text-slate-500">Knows your skills, gaps and roadmap. Ask anything.</p>
      <div ref={box} className="mt-4 grid max-h-80 gap-3 overflow-y-auto">
        {chat.length === 0 && (
          <div className="flex flex-wrap gap-2">
            {suggestions.map((s) => (
              <button key={s} onClick={() => send(s)} className="rounded-full border border-indigo-200 px-3 py-1.5 text-sm text-indigo-700 hover:bg-indigo-50">{s}</button>
            ))}
          </div>
        )}
        {chat.map((m, i) => (
          <div key={i} className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm ${m.role === "user" ? "justify-self-end bg-indigo-600 text-white" : "justify-self-start bg-slate-100 text-slate-800"}`}>
            {m.content}
          </div>
        ))}
        {asking && <div className="justify-self-start rounded-2xl bg-slate-100 px-4 py-2.5 text-sm text-slate-500">Thinking…</div>}
      </div>
      <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); send(q); }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask your mentor…" className="min-w-0 flex-1 rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100" />
        <Button type="submit" disabled={asking || !q.trim()}>Send</Button>
      </form>
    </Card>
  );
}
