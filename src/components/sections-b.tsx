"use client";
import { useState } from "react";
import { ArrowRight, ArrowUpRight, Check, Copy, Flag, Hammer, Mic, Printer, RefreshCw, Trophy } from "lucide-react";
import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { INTERN_READY, JOB_READY, PROJECT_GAIN, TASK_GAIN, streak } from "@/lib/score";
import { useApp } from "@/lib/store";
import { chartColors, useTheme } from "@/lib/theme";
import type { ProjectLevel } from "@/lib/types";
import { Button, Card, Empty, Figure, Meter, PageHead, Tag, field } from "./ui";

const TYPE_TONE = { learn: "sky", practice: "sand", project: "pine" } as const;
const LEVEL_TONE: Record<ProjectLevel, "pine" | "sky" | "brick"> = { Beginner: "pine", Intermediate: "sky", Advanced: "brick" };

// ---------------- 04 Roadmap ----------------

export function RoadmapSection() {
  const { s, busy, actions } = useApp();
  const r = s.roadmap;
  const [hrs, setHrs] = useState(r?.hoursPerWeek ?? s.profile.hoursPerWeek);
  const [weeks, setWeeks] = useState(r?.weeks ?? s.profile.weeks);
  const tasks = r?.phases.flatMap((p) => p.tasks) ?? [];
  const doneN = tasks.filter((t) => s.done[t.id]).length;

  const controls = (
    <div className="flex flex-wrap items-end gap-6">
      <label className="grid gap-2 text-sm">
        <span>Hours per week <b className="font-mono">{hrs}h</b></span>
        <input type="range" min={2} max={30} value={hrs} onChange={(e) => setHrs(+e.target.value)} className="w-48" />
      </label>
      <label className="grid gap-2 text-sm">
        Timeline
        <select value={weeks} onChange={(e) => setWeeks(+e.target.value)} className={`${field} w-32 py-2`}>
          {[4, 8, 12, 16, 24].map((w) => <option key={w} value={w}>{w} weeks</option>)}
        </select>
      </label>
      <Button loading={busy.roadmap} onClick={() => actions.generateRoadmap(hrs, weeks)}>
        {r ? <><RefreshCw className="h-4 w-4" /> Re-plan with my progress</> : <>Create my roadmap <ArrowRight className="h-4 w-4" /></>}
      </Button>
    </div>
  );

  if (!r)
    return (
      <>
        <PageHead num="04" kicker="Personalised roadmap" title="A plan built around your week" intro="Tell Harsh how much time you really have. The plan starts with foundations, adds projects as you go and ends with a finished portfolio piece." />
        <Card>{controls}</Card>
        {!s.quizTaken && <p className="mt-4 text-sm text-muted">Tip: do the skill check first so the plan is based on verified levels.</p>}
      </>
    );

  return (
    <>
      <PageHead
        num="04"
        kicker="Personalised roadmap"
        title={`${r.weeks} weeks to ${s.profile.targetRole}`}
        intro={<>Planned for <b>{r.hoursPerWeek} hours a week</b>. Tick tasks off as you go. Your skills and readiness update straight away, and you can re-plan at any time.</>}
        actions={<Button variant="outline" onClick={() => window.print()}><Printer className="h-4 w-4" /> Print / PDF</Button>}
      />
      <Card tone="plain" className="mb-8 print:hidden">{controls}</Card>

      <div className="overflow-x-auto rounded-2xl border border-line bg-card">
        <table className="w-full min-w-[560px] text-sm">
          <thead><tr className="border-b border-line bg-paper text-left"><th className="px-5 py-3 font-semibold">Timeline</th><th className="px-5 py-3 font-semibold">Learning focus</th><th className="px-5 py-3 font-semibold">Suggested activity</th></tr></thead>
          <tbody>
            {r.phases.map((p, i) => (
              <tr key={i} className="border-b border-line last:border-0"><td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs">{p.weeks}</td><td className="px-5 py-3.5 font-medium">{p.focus}</td><td className="px-5 py-3.5 text-muted">{p.activity}</td></tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-8 flex items-center gap-4">
        <div className="flex-1"><Meter value={(doneN / Math.max(tasks.length, 1)) * 100} /></div>
        <span className="font-mono text-xs text-muted">{doneN}/{tasks.length} tasks</span>
      </div>

      <div className="mt-8 space-y-10">
        {r.phases.map((ph, i) => {
          const d = ph.tasks.filter((t) => s.done[t.id]).length;
          const complete = d === ph.tasks.length && d > 0;
          return (
            <section key={i} className="grid gap-4 md:grid-cols-[170px_1fr]">
              <div>
                <p className="font-mono text-xs text-muted">{ph.weeks}</p>
                <h3 className="font-display mt-1 text-xl">{ph.title}</h3>
                <p className="mt-1 text-xs text-muted">{d}/{ph.tasks.length} done</p>
              </div>
              <div>
                <ul className="overflow-hidden rounded-2xl border border-line bg-card">
                  {ph.tasks.map((t, k) => (
                    <li key={t.id} className={k ? "border-t border-line" : ""}>
                      <label className={`flex cursor-pointer items-start gap-3.5 px-4 py-3.5 transition hover:bg-paper ${s.done[t.id] ? "bg-pine-soft/40" : ""}`}>
                        <input type="checkbox" checked={!!s.done[t.id]} onChange={() => actions.toggleTask(t.id)} className="mt-1 h-4 w-4" />
                        <div className="min-w-0 flex-1">
                          <p className={`text-[15px] ${s.done[t.id] ? "text-muted line-through" : ""}`}>{t.title}</p>
                          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                            <Tag tone={TYPE_TONE[t.type]}>{t.type}</Tag>
                            <span className="text-muted">{t.skill} +{TASK_GAIN[t.type]}</span>
                            {t.resource && <a href={t.resource.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 text-pine-2 hover:underline">{t.resource.title}<ArrowUpRight className="h-3 w-3" /></a>}
                          </div>
                        </div>
                      </label>
                    </li>
                  ))}
                </ul>
                <p className={`mt-3 flex items-start gap-2 text-sm ${complete ? "text-pine-2" : "text-muted"}`}>
                  <Flag className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} /><span><b>Milestone{complete ? " reached" : ""}:</b> {ph.milestone}</span>
                </p>
              </div>
            </section>
          );
        })}
      </div>

      {r.capstone.title && (
        <Card tone="sand" className="mt-12 flex flex-wrap items-start gap-5">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-pine text-cream"><Trophy className="h-5 w-5" strokeWidth={1.75} /></span>
          <div className="min-w-0 flex-1">
            <p className="label">Capstone project</p>
            <p className="font-display mt-1 text-xl">{r.capstone.title}</p>
            <p className="mt-1 text-sm leading-relaxed text-muted">{r.capstone.description}</p>
          </div>
          <Button size="sm" variant="outline" className="print:hidden" onClick={() => actions.go("projects")}>Project ideas <ArrowRight className="h-3.5 w-3.5" /></Button>
        </Card>
      )}
    </>
  );
}

// ---------------- 05 Projects ----------------

export function ProjectsSection() {
  const { s, busy, actions } = useApp();
  if (!s.projects.length)
    return (
      <>
        <PageHead num="05" kicker="Practical projects" title="Build things that prove you can do the job" intro="Certificates are easy to collect. Projects show what you can actually do. These are picked for your gaps and your level." />
        <Empty icon={<Hammer className="h-5 w-5" />} title="Get three projects made for you" text="One beginner, one intermediate and one advanced project, each with build steps and what it proves to a recruiter." action={<Button loading={busy.projects} onClick={actions.generateProjects}>Suggest projects</Button>} />
      </>
    );
  const doneN = Object.values(s.projectStatus).filter((v) => v === "done").length;
  return (
    <>
      <PageHead num="05" kicker="Practical projects" title="Your portfolio projects" intro={<>Finishing a project adds <b>+{PROJECT_GAIN}</b> to every skill it uses. Completed so far: {doneN}.</>} actions={<Button variant="outline" loading={busy.projects} onClick={actions.generateProjects}><RefreshCw className="h-4 w-4" /> More ideas</Button>} />
      <div className="grid gap-5 lg:grid-cols-3">
        {s.projects.map((p) => {
          const st = s.projectStatus[p.id];
          return (
            <Card key={p.id} className={`flex flex-col ${st === "done" ? "!border-pine" : ""}`}>
              <div className="flex items-center justify-between">
                <Tag tone={LEVEL_TONE[p.level]}>{p.level}</Tag>
                {st && <span className={`text-xs ${st === "done" ? "text-pine-2" : "text-sky"}`}>{st === "done" ? "Completed" : "In progress"}</span>}
              </div>
              <h3 className="font-display mt-4 text-xl leading-snug">{p.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{p.description}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">{p.skills.map((x) => <Tag key={x}>{x}</Tag>)}</div>
              <ol className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
                {p.steps.map((x, i) => <li key={i} className="flex gap-3"><span className="font-mono text-xs text-muted">{i + 1}.</span><span>{x}</span></li>)}
              </ol>
              <p className="mt-4 text-xs leading-relaxed text-muted"><b className="text-ink">Why it matters:</b> {p.outcome}</p>
              <div className="mt-auto flex flex-wrap gap-2 pt-5">
                {!st && <Button size="sm" onClick={() => actions.setProjectStatus(p.id, "doing")}>I&apos;m starting this</Button>}
                {st === "doing" && <Button size="sm" onClick={() => actions.setProjectStatus(p.id, "done")}><Check className="h-3.5 w-3.5" /> Mark finished</Button>}
                {st && <Button size="sm" variant="ghost" onClick={() => actions.setProjectStatus(p.id, null)}>Undo</Button>}
              </div>
            </Card>
          );
        })}
      </div>
    </>
  );
}

// ---------------- 06 Progress ----------------

export function ProgressSection() {
  const { s, skills, score } = useApp();
  const cc = chartColors(useTheme().theme);
  const tasks = s.roadmap?.phases.flatMap((p) => p.tasks) ?? [];
  const doneN = tasks.filter((t) => s.done[t.id]).length;
  const projDone = Object.values(s.projectStatus).filter((v) => v === "done").length;
  const days = streak([...Object.values(s.done), ...Object.values(s.projectDates)]);
  const milestones = s.roadmap?.phases.map((p) => ({ ...p, reached: p.tasks.length > 0 && p.tasks.every((t) => s.done[t.id]) })) ?? [];
  const est = new Map(s.analysis!.skills.map((x) => [x.name, x.level]));
  const chart = s.history.map((h, i) => ({ i: i + 1, readiness: h.readiness, label: h.label, when: new Date(h.at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) }));

  return (
    <>
      <PageHead num="06" kicker="Track progress" title="How far you've come" intro="Every task, milestone and project you finish feeds back into your skills, so the numbers here are always current." />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Figure accent label="Readiness" value={`${score}%`} note={`started at ${s.startScore}%`} />
        <Figure label="Tasks completed" value={`${doneN}/${tasks.length || 0}`} note={`${projDone} project${projDone === 1 ? "" : "s"} finished`} />
        <Figure label="Milestones" value={`${milestones.filter((m) => m.reached).length}/${milestones.length || 0}`} note="roadmap phases done" />
        <Figure label="Streak" value={days} note={days === 1 ? "day in a row" : "days in a row"} />
      </div>

      <Card className="mt-6">
        <div className="flex items-baseline justify-between"><p className="label">Readiness over time</p><span className="text-[11px] text-muted">dashed lines: internship {INTERN_READY}% · job {JOB_READY}%</span></div>
        {chart.length < 2 ? (
          <p className="py-12 text-center text-sm text-muted">Finish a task or the skill check and your growth line starts here.</p>
        ) : (
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chart} margin={{ left: -22, right: 8, top: 8 }}>
                <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={cc.you} stopOpacity={0.25} /><stop offset="100%" stopColor={cc.you} stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid stroke={cc.grid} vertical={false} />
                <XAxis dataKey="i" tick={{ fontSize: 11, fill: cc.tick }} tickLine={false} axisLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: cc.tick }} tickLine={false} axisLine={false} />
                <ReferenceLine y={JOB_READY} stroke={cc.job} strokeDasharray="4 4" />
                <ReferenceLine y={INTERN_READY} stroke={cc.intern} strokeDasharray="4 4" />
                <Tooltip formatter={(v) => [`${v}%`, "Readiness"]} labelFormatter={(_, p) => (p?.[0] ? `${p[0].payload.label} · ${p[0].payload.when}` : "")} />
                <Area type="monotone" dataKey="readiness" stroke={cc.you} strokeWidth={2} fill="url(#g)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <p className="label">Skill development</p>
          <div className="mt-5 space-y-4">
            {skills.map((x) => {
              const start = est.get(x.name) ?? x.level;
              const d = x.level - start;
              return (
                <div key={x.name}>
                  <div className="mb-1.5 flex justify-between text-sm"><span>{x.name}</span><span className="font-mono text-xs text-muted">{start} → <b className="text-ink">{x.level}</b>{d !== 0 && <span className={d > 0 ? " text-pine-2" : " text-brick"}> ({d > 0 ? "+" : ""}{d})</span>}</span></div>
                  <Meter value={x.level} target={x.target} thin />
                </div>
              );
            })}
          </div>
        </Card>
        <div className="grid content-start gap-6">
          <Card>
            <p className="label">Milestones</p>
            {milestones.length ? (
              <ul className="mt-4 space-y-3">
                {milestones.map((m, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm">
                    <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${m.reached ? "border-pine bg-pine text-cream" : "border-line"}`}>{m.reached && <Check className="h-3 w-3" />}</span>
                    <span><span className="font-mono text-xs text-muted">{m.weeks}</span><br /><span className={m.reached ? "" : "text-muted"}>{m.milestone}</span></span>
                  </li>
                ))}
              </ul>
            ) : <p className="mt-3 text-sm text-muted">Your milestones appear once you create a roadmap.</p>}
          </Card>
          <Card>
            <p className="label">Recent activity</p>
            <ul className="mt-3 divide-y divide-line">
              {[...s.history].reverse().slice(0, 8).map((h, i) => (
                <li key={i} className="flex items-center justify-between py-2.5 text-sm"><span>{h.label}</span><span className="font-mono text-xs text-muted">{h.readiness}% · {new Date(h.at).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</span></li>
              ))}
              {!s.history.length && <li className="py-2 text-sm text-muted">Nothing yet.</li>}
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}

// ---------------- 07 Opportunities ----------------

export function OpportunitiesSection() {
  const { s, score, busy, actions } = useApp();
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState<number | null>(null);
  const o = s.opportunities;

  if (!o)
    return (
      <>
        <PageHead num="07" kicker="Prepare for opportunities" title="Getting ready to apply" intro="An honest view of what you can apply for today, resume lines from your real experience, where to look, and interview practice with feedback." />
        <Empty icon={<Mic className="h-5 w-5" />} title={`You're ${score}% ready for ${s.profile.targetRole}`} text="Generate your preparation pack. Come back and refresh it as your readiness grows." action={<Button loading={busy.opportunities} onClick={actions.generateOpportunities}>Prepare my pack</Button>} />
      </>
    );

  const stages = [["Foundation", 0], ["Internship-ready", INTERN_READY], ["Job-ready", JOB_READY]] as const;
  return (
    <>
      <PageHead num="07" kicker="Prepare for opportunities" title="Your preparation pack" actions={<Button variant="outline" loading={busy.opportunities} onClick={actions.generateOpportunities}><RefreshCw className="h-4 w-4" /> Refresh</Button>} />
      <Card tone="pine">
        <div className="flex flex-wrap items-center gap-3"><Tag tone="lime">{o.stage}</Tag><span className="font-mono text-xs text-cream/60">readiness {score}%</span></div>
        <p className="font-display mt-4 max-w-3xl text-2xl leading-snug">{o.verdict}</p>
        <div className="mt-6 grid grid-cols-3 gap-1">
          {stages.map(([n, from]) => (
            <div key={n}>
              <div className={`h-1.5 rounded-full ${score >= from ? "bg-lime" : "bg-cream/15"}`} />
              <p className="mt-1.5 text-[11px] text-cream/60">{n} · {from}%+</p>
            </div>
          ))}
        </div>
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <p className="label">This week</p>
          <ul className="mt-4 space-y-1">
            {o.checklist.map((c, i) => (
              <li key={i}><label className="flex cursor-pointer gap-3 rounded-lg px-2 py-2 text-sm hover:bg-paper"><input type="checkbox" checked={!!checked[i]} onChange={() => setChecked((x) => ({ ...x, [i]: !x[i] }))} className="mt-0.5" /><span className={checked[i] ? "text-muted line-through" : ""}>{c}</span></label></li>
            ))}
          </ul>
        </Card>
        <div className="grid content-start gap-6">
          <Card>
            <p className="label">Resume lines</p>
            <ul className="mt-4 space-y-2">
              {o.resumeBullets.map((b, i) => (
                <li key={i} className="flex items-start gap-3 rounded-lg bg-paper p-3 text-sm leading-relaxed">
                  <span className="flex-1">{b}</span>
                  <button onClick={() => { navigator.clipboard?.writeText(b); setCopied(i); setTimeout(() => setCopied(null), 1200); }} className="shrink-0 text-muted hover:text-ink" aria-label="Copy">{copied === i ? <Check className="h-4 w-4 text-pine-2" /> : <Copy className="h-4 w-4" />}</button>
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <p className="label">Where to apply</p>
            <ul className="mt-3 divide-y divide-line">
              {o.platforms.map((p) => (
                <li key={p.url}><a href={p.url} target="_blank" rel="noreferrer" className="flex items-center justify-between gap-3 py-2.5 hover:text-pine-2"><span><span className="text-sm font-medium">{p.name}</span><span className="block text-xs text-muted">{p.why}</span></span><ArrowUpRight className="h-4 w-4 shrink-0" /></a></li>
              ))}
            </ul>
          </Card>
        </div>
      </div>

      <h2 className="font-display mt-14 text-2xl">Practise the interview</h2>
      <p className="mt-1 text-sm text-muted">Write your answer the way you&apos;d say it. You&apos;ll get a score, what worked, what to fix and a stronger version.</p>
      <div className="mt-6 space-y-4">
        {o.questions.map((q, i) => {
          const fb = s.feedback[q.id];
          return (
            <Card key={q.id}>
              <div className="flex flex-wrap items-center gap-2"><span className="font-mono text-xs text-muted">Q{i + 1}</span>{q.skill && <Tag>{q.skill}</Tag>}</div>
              <p className="font-display mt-2 text-lg leading-snug">{q.question}</p>
              <p className="mt-1 text-xs text-muted">Hint: {q.hint}</p>
              <textarea value={answers[q.id] ?? ""} onChange={(e) => setAnswers((a) => ({ ...a, [q.id]: e.target.value }))} placeholder="Your answer…" className={`${field} mt-4 min-h-24`} />
              <div className="mt-3 flex justify-end">
                <Button size="sm" loading={busy[`eval-${q.id}`]} disabled={(answers[q.id] ?? "").trim().length < 10} onClick={() => actions.evaluate(q.id, q.question, answers[q.id])}>Get feedback</Button>
              </div>
              {fb && (
                <div className="rise mt-5 grid gap-5 border-t border-line pt-5 md:grid-cols-[90px_1fr]">
                  <div><p className="font-display text-4xl">{fb.score}<span className="text-lg text-muted">/10</span></p></div>
                  <div className="space-y-2 text-sm leading-relaxed">
                    {fb.strengths.length > 0 && <p><b className="text-pine-2">Worked well:</b> {fb.strengths.join("; ")}</p>}
                    {fb.improve.length > 0 && <p><b className="text-brick">Improve:</b> {fb.improve.join("; ")}</p>}
                    <details className="rounded-lg bg-paper p-3"><summary className="cursor-pointer font-medium">See a stronger answer</summary><p className="mt-2 whitespace-pre-wrap text-muted">{fb.betterAnswer}</p></details>
                  </div>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </>
  );
}
