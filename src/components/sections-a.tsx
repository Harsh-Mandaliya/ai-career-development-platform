"use client";
import { useState } from "react";
import { ArrowRight, ArrowUpRight, Check, RotateCcw, X } from "lucide-react";
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Legend, Tooltip } from "recharts";
import { ROLES, ROLE_NAMES, findRole, resourcesFor } from "@/lib/knowledge";
import { forecastWeeks, INTERN_READY, JOB_READY, prioritizedGaps, stageOf } from "@/lib/score";
import { useApp, type Section } from "@/lib/store";
import { chartColors, useTheme } from "@/lib/theme";
import type { QuizQuestion, Skill } from "@/lib/types";
import { Button, Card, Empty, Meter, PageHead, Ring, Tag } from "./ui";

const IMPORTANCE = { 3: { label: "Must have", tone: "brick" as const }, 2: { label: "Important", tone: "sky" as const }, 1: { label: "Good to have", tone: "neutral" as const } };
const fmtDate = (w: number) => new Date(Date.now() + w * 7 * 86400000).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
const roleSkills = (r: string) => ROLES[findRole(r) ?? ""]?.skills.map((x) => x.name) ?? [];

/** Output block styled like a short report: label on the left, finding on the right. */
function Report({ rows, title }: { title: string; rows: [string, React.ReactNode][] }) {
  return (
    <Card tone="pine" className="mb-8">
      <p className="label !text-cream/60">{title}</p>
      <dl className="mt-4 divide-y divide-cream/10">
        {rows.map(([k, v]) => (
          <div key={k} className="grid gap-1 py-3 sm:grid-cols-[190px_1fr] sm:gap-6">
            <dt className="text-sm text-cream/60">{k}</dt>
            <dd className="text-[15px]">{v}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

// ---------------- Overview ----------------

export function Overview() {
  const { s, skills, score, actions } = useApp();
  const tasks = s.roadmap?.phases.flatMap((p) => p.tasks) ?? [];
  const next = tasks.find((t) => !s.done[t.id]);
  const gaps = prioritizedGaps(skills);
  const started = Object.keys(s.projectStatus).length;
  const first = s.profile.name.split(" ")[0];

  const journey: { n: string; t: string; d: string; done: boolean; go: Section }[] = [
    { n: "01", t: "Career paths", d: `${s.analysis?.matches.length ?? 0} paths matched to you`, done: !!s.analysis, go: "careers" },
    { n: "02", t: "Skill check", d: s.quizTaken ? "Levels verified by quiz" : "2-minute quiz, not taken yet", done: s.quizTaken, go: "assessment" },
    { n: "03", t: "Skill gaps", d: gaps[0] ? `Biggest gap: ${gaps[0].name}` : "No gaps left", done: s.quizTaken, go: "gaps" },
    { n: "04", t: "Roadmap", d: s.roadmap ? `${s.roadmap.weeks} weeks · ${s.roadmap.hoursPerWeek} h/week` : "Not built yet", done: !!s.roadmap, go: "roadmap" },
    { n: "05", t: "Projects", d: s.projects.length ? `${s.projects.length} ideas · ${started} started` : "Get project ideas", done: started > 0, go: "projects" },
    { n: "06", t: "Progress", d: `${Object.keys(s.done).length} tasks completed`, done: Object.keys(s.done).length > 0, go: "progress" },
    { n: "07", t: "Opportunities", d: s.opportunities ? s.opportunities.stage : "Interview prep and where to apply", done: !!s.opportunities, go: "opportunities" },
  ];
  const nextStep = journey.find((j) => !j.done);

  return (
    <>
      <PageHead kicker={s.profile.education || "Your dashboard"} title={<>{first ? `${first}, here's` : "Here's"} your way to <span className="mark">{s.profile.targetRole}</span></>} intro={s.analysis?.summary} />

      <div className="grid gap-5 lg:grid-cols-[1fr_1fr_1.1fr]">
        <Card className="flex items-center gap-5">
          <Ring value={score} size={120} label={stageOf(score)} />
          <div className="space-y-2 text-sm">
            <p className="label">Readiness</p>
            <p><span className="text-muted">Started at</span> <b>{s.startScore}%</b></p>
            <p><span className="text-muted">Grown by</span> <b className="text-pine-2">+{Math.max(score - s.startScore, 0)}</b></p>
            <p><span className="text-muted">Job-ready at</span> <b>{JOB_READY}%</b></p>
          </div>
        </Card>
        <TimeToReady />
        <Card tone="sand" className="flex flex-col">
          <p className="label">Do this next</p>
          {next ? (
            <>
              <p className="font-display mt-3 text-xl leading-snug">{next.title}</p>
              <p className="mt-1 text-sm text-muted">Builds {next.skill}</p>
              <div className="mt-auto flex flex-wrap gap-2 pt-5">
                <Button size="sm" onClick={() => actions.toggleTask(next.id)}><Check className="h-3.5 w-3.5" /> Done</Button>
                {next.resource && <a href={next.resource.url} target="_blank" rel="noreferrer" className="inline-flex h-8 items-center gap-1 rounded-full border border-ink/15 bg-card px-3 text-xs font-medium hover:border-ink/40">{next.resource.title} <ArrowUpRight className="h-3 w-3" /></a>}
              </div>
            </>
          ) : nextStep ? (
            <>
              <p className="font-display mt-3 text-xl">{nextStep.t}</p>
              <p className="mt-1 text-sm text-muted">{nextStep.d}</p>
              <div className="mt-auto pt-5"><Button size="sm" onClick={() => actions.go(nextStep.go)}>Go there <ArrowRight className="h-3.5 w-3.5" /></Button></div>
            </>
          ) : (
            <p className="font-display mt-3 text-xl">Every step is done. Time to apply.</p>
          )}
        </Card>
      </div>

      <div className="mt-10 flex items-baseline justify-between">
        <h2 className="font-display text-2xl">Your journey</h2>
        <span className="font-mono text-xs text-muted">{journey.filter((j) => j.done).length} of 7 done</span>
      </div>
      <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-card">
        {journey.map((j, i) => (
          <button key={j.n} onClick={() => actions.go(j.go)} className={`group flex w-full items-center gap-4 px-5 py-4 text-left transition hover:bg-paper ${i ? "border-t border-line" : ""}`}>
            <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs ${j.done ? "border-pine bg-pine text-cream" : j === nextStep ? "border-pine text-pine-2" : "border-line text-muted"}`}>{j.done ? <Check className="h-3.5 w-3.5" /> : j.n}</span>
            <span className="w-40 shrink-0 font-medium">{j.t}</span>
            <span className="hidden flex-1 truncate text-sm text-muted sm:block">{j.d}</span>
            {j === nextStep && <Tag tone="lime">Up next</Tag>}
            <ArrowRight className="h-4 w-4 text-muted transition group-hover:translate-x-0.5" />
          </button>
        ))}
      </div>

      {!!s.analysis?.strengths.length && (
        <div className="mt-10">
          <h2 className="font-display text-2xl">What you already have going for you</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {s.analysis.strengths.map((x, i) => <li key={i} className="flex gap-3 rounded-xl border border-line bg-card p-4 text-sm"><Check className="mt-0.5 h-4 w-4 shrink-0 text-pine-2" />{x}</li>)}
          </ul>
        </div>
      )}
    </>
  );
}

/** Our own idea: a what-if simulator for "how long until I'm ready?" */
export function TimeToReady() {
  const { s, skills } = useApp();
  const [hrs, setHrs] = useState(s.profile.hoursPerWeek);
  const intern = forecastWeeks(skills, hrs, INTERN_READY);
  const job = forecastWeeks(skills, hrs, JOB_READY);
  const show = (w: number | null) => (w === 0 ? "now" : w ? `${w} weeks` : "1 year+");
  return (
    <Card>
      <p className="label">Time to ready</p>
      <p className="mt-3 text-sm">If I study <b className="font-mono">{hrs}h</b> a week</p>
      <input type="range" min={2} max={30} value={hrs} onChange={(e) => setHrs(+e.target.value)} className="mt-2 w-full" aria-label="Hours per week" />
      <div className="mt-3 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line">
        <div className="bg-card p-3"><p className="text-[11px] text-muted">Internship-ready</p><p className="font-display text-xl">{show(intern)}</p><p className="text-[11px] text-muted">{intern ? `by ${fmtDate(intern)}` : " "}</p></div>
        <div className="bg-card p-3"><p className="text-[11px] text-muted">Job-ready</p><p className="font-display text-xl text-pine-2">{show(job)}</p><p className="text-[11px] text-muted">{job ? `by ${fmtDate(job)}` : " "}</p></div>
      </div>
      <p className="mt-2 text-[11px] text-muted">A rough estimate from your gaps, assuming focused study.</p>
    </Card>
  );
}

// ---------------- 01 Career paths ----------------

export function Careers() {
  const { s, actions } = useApp();
  const a = s.analysis!;
  const two = a.matches.slice(0, 2).map((m) => m.role);
  const recSkills = [...new Set(two.flatMap((r) => ROLES[findRole(r) ?? ""]?.skills.filter((x) => x.importance >= 2).map((x) => x.name) ?? []))].slice(0, 5);

  return (
    <>
      <PageHead num="01" kicker="Discover career paths" title="Careers that suit you" intro="Matched on what you enjoy and on the evidence in your profile. Pick one to set as your goal, or compare them first." />
      <Report
        title="Recommendation"
        rows={[
          ["Recommended paths", two.join(", ")],
          ["Suggested next step", `Explore ${two.length > 1 ? "both paths" : "this path"} through an introductory module and a few practical exercises.`],
          ["Recommended skills", recSkills.join(", ")],
          ["Suggested action", <>Complete a beginner-level project to test your interest. <button className="underline decoration-lime underline-offset-4" onClick={() => actions.go("projects")}>See projects</button></>],
        ]}
      />
      <div className="grid gap-5 md:grid-cols-3">
        {a.matches.map((m, i) => {
          const active = m.role === s.profile.targetRole;
          const intro = resourcesFor(roleSkills(m.role)[0] ?? "")[0];
          return (
            <Card key={m.role} className={`flex flex-col ${active ? "!border-pine ring-1 ring-pine" : ""}`}>
              <div className="flex items-start justify-between">
                <span className="font-mono text-xs text-muted">Match {i + 1}</span>
                <span className="font-display text-3xl">{m.fit}<span className="text-base text-muted">%</span></span>
              </div>
              <h3 className="font-display mt-2 text-xl">{m.role}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{m.why}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">{roleSkills(m.role).slice(0, 5).map((x) => <Tag key={x}>{x}</Tag>)}</div>
              <div className="mt-auto flex flex-wrap items-center gap-3 pt-5">
                {active ? <Tag tone="pine"><Check className="h-3 w-3" /> Your goal</Tag> : <Button size="sm" variant="outline" onClick={() => actions.changeRole(m.role)}>Set as my goal</Button>}
                {intro && <a href={intro.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-muted hover:text-ink">Intro module <ArrowUpRight className="h-3 w-3" /></a>}
              </div>
            </Card>
          );
        })}
      </div>

      <h2 className="font-display mt-14 text-2xl">All career paths</h2>
      <p className="mt-1 text-sm text-muted">Choosing a different path re-runs the analysis for that role.</p>
      <div className="mt-5 overflow-hidden rounded-2xl border border-line bg-card">
        {ROLE_NAMES.map((r, i) => (
          <div key={r} className={`grid items-center gap-2 px-5 py-4 sm:grid-cols-[220px_1fr_auto] sm:gap-6 ${i ? "border-t border-line" : ""}`}>
            <p className="font-medium">{r}</p>
            <p className="text-sm text-muted">{ROLES[r].description}</p>
            {r === s.profile.targetRole ? <Tag tone="pine">Current goal</Tag> : <button onClick={() => actions.changeRole(r)} className="inline-flex items-center gap-1 justify-self-start text-sm text-pine-2 hover:underline">Explore <ArrowRight className="h-3.5 w-3.5" /></button>}
          </div>
        ))}
      </div>
    </>
  );
}

// ---------------- 02 Skill check ----------------

export function Assessment() {
  const { s, busy, actions } = useApp();
  const est = new Map(s.analysis!.skills.map((x) => [x.name, x.level]));
  if (s.quiz.length) return <Quiz questions={s.quiz} onFinish={actions.submitQuiz} onCancel={actions.cancelQuiz} />;

  if (!s.quizTaken)
    return (
      <>
        <PageHead num="02" kicker="Assess your skills" title="Let's check where you really are" intro="Harsh has estimated your level from your profile. A short quiz now confirms or corrects that, because people tend to over- or under-rate themselves." />
        <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <Card>
            <ol className="space-y-5">
              {[
                ["Questions written for you", "Two questions for each of your most important skills."],
                ["Difficulty that fits", "Basics if you're new to a skill, interview-level if you're strong."],
                ["Evidence wins", "Your quiz result counts for 60% of the final level and the estimate for 40%."],
              ].map(([t, d], i) => (
                <li key={t} className="flex gap-4">
                  <span className="font-display text-2xl text-pine-2/40">{i + 1}</span>
                  <div><p className="font-medium">{t}</p><p className="text-sm text-muted">{d}</p></div>
                </li>
              ))}
            </ol>
            <Button className="mt-8" size="lg" loading={busy.quiz} onClick={actions.startQuiz}>{busy.quiz ? "Preparing your questions…" : "Start the 2-minute check"}</Button>
          </Card>
          <Card tone="plain">
            <p className="label">Current estimates</p>
            <div className="mt-4 space-y-4">
              {s.analysis!.skills.map((x) => (
                <div key={x.name}>
                  <div className="mb-1.5 flex justify-between text-sm"><span>{x.name}</span><span className="font-mono text-xs text-muted">{x.level}</span></div>
                  <Meter value={x.level} thin />
                </div>
              ))}
            </div>
          </Card>
        </div>
      </>
    );

  return (
    <>
      <PageHead num="02" kicker="Assess your skills" title="Your verified skill profile" intro="Here's how your quiz answers changed the first estimate." actions={<><Button variant="outline" loading={busy.quiz} onClick={actions.startQuiz}><RotateCcw className="h-4 w-4" /> Retake</Button><Button onClick={() => actions.go("gaps")}>See my gaps <ArrowRight className="h-4 w-4" /></Button></>} />
      <div className="overflow-x-auto rounded-2xl border border-line bg-card">
        <table className="w-full min-w-[620px] text-sm">
          <thead><tr className="border-b border-line text-left"><th className="label px-5 py-3 !font-normal">Skill</th><th className="label px-5 py-3 !font-normal">First estimate</th><th className="label px-5 py-3 !font-normal">Quiz</th><th className="label px-5 py-3 !font-normal">Verified level</th><th className="label px-5 py-3 !font-normal">Role needs</th></tr></thead>
          <tbody>
            {s.baseSkills.map((x) => {
              const before = est.get(x.name) ?? 0;
              const d = x.level - before;
              return (
                <tr key={x.name} className="border-b border-line last:border-0">
                  <td className="px-5 py-3.5 font-medium">{x.name}</td>
                  <td className="px-5 py-3.5 font-mono text-muted">{before}</td>
                  <td className="px-5 py-3.5">{x.verified ? <Tag tone={(x.quizScore ?? 0) >= 50 ? "pine" : "brick"}>{x.quizScore}% correct</Tag> : <span className="text-xs text-muted">not tested</span>}</td>
                  <td className="px-5 py-3.5"><span className="font-display text-lg">{x.level}</span>{x.verified && d !== 0 && <span className={`ml-2 font-mono text-xs ${d > 0 ? "text-pine-2" : "text-brick"}`}>{d > 0 ? "+" : ""}{d}</span>}</td>
                  <td className="px-5 py-3.5 font-mono text-muted">{x.target}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}

function Quiz({ questions, onFinish, onCancel }: { questions: QuizQuestion[]; onFinish: (a: Record<string, number>) => void; onCancel: () => void }) {
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const q = questions[i];
  const chosen = answers[q.id];
  const answered = chosen !== undefined;
  const last = i === questions.length - 1;

  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex items-center justify-between">
        <p className="label">Question {i + 1} of {questions.length} · {q.skill}</p>
        <button onClick={onCancel} className="flex items-center gap-1 text-xs text-muted hover:text-ink"><X className="h-3.5 w-3.5" /> Stop</button>
      </div>
      <div className="mt-3 flex gap-1">
        {questions.map((x, k) => <span key={x.id} className={`h-1 flex-1 rounded-full ${k < i || (k === i && answered) ? (answers[x.id] === x.answer ? "bg-pine-2" : "bg-brick") : k === i ? "bg-night/70" : "bg-line"}`} />)}
      </div>
      <h2 className="font-display mt-8 text-[28px] leading-snug">{q.question}</h2>
      <div className="mt-6 grid gap-2.5">
        {q.options.map((o, k) => {
          const st = !answered ? "border-line bg-card hover:border-ink/40" : k === q.answer ? "border-pine-2 bg-pine-soft" : k === chosen ? "border-brick bg-brick-soft" : "border-line bg-card opacity-50";
          return (
            <button key={k} disabled={answered} onClick={() => setAnswers((a) => ({ ...a, [q.id]: k }))} className={`flex items-start gap-4 rounded-xl border px-4 py-3.5 text-left text-[15px] transition ${st}`}>
              <span className="mt-0.5 font-mono text-xs text-muted">{String.fromCharCode(65 + k)}</span>{o}
            </button>
          );
        })}
      </div>
      {answered && <p className="rise mt-5 border-l-2 border-pine pl-4 text-sm leading-relaxed"><b>{chosen === q.answer ? "Right. " : "Not quite. "}</b>{q.explanation}</p>}
      <div className="mt-8 flex justify-end">
        <Button disabled={!answered} onClick={() => (last ? onFinish(answers) : setI(i + 1))}>{last ? "See my results" : "Next"} <ArrowRight className="h-4 w-4" /></Button>
      </div>
    </div>
  );
}

// ---------------- 03 Skill gaps ----------------

export function Gaps() {
  const { s, skills, actions } = useApp();
  const cc = chartColors(useTheme().theme);
  const gaps = prioritizedGaps(skills);
  const existing = skills.filter((x) => x.level >= 35);
  const met = skills.filter((x) => x.level >= x.target);
  if (!skills.length) return <Empty icon={<X />} title="No skills yet" text="Fill in your profile first." />;
  const radar = skills.map((x) => ({ skill: x.name.length > 16 ? x.name.slice(0, 15) + "…" : x.name, You: x.level, Needed: x.target }));
  const ordered: (Skill & { gap: number })[] = [...gaps, ...met.map((x) => ({ ...x, gap: 0 }))];

  return (
    <>
      <PageHead num="03" kicker="Skill-gap analysis" title={`What it takes to be ${/^[aeiou]/i.test(s.profile.targetRole) ? "an" : "a"} ${s.profile.targetRole}`} intro={s.quizTaken ? "Based on your verified skill check." : "Based on first estimates. Take the skill check to make this more accurate."} />
      <Report
        title="Gap summary"
        rows={[
          ["Existing skills", existing.length ? existing.map((x) => x.name).join(", ") : "Early foundations, which is a perfectly fine place to start"],
          ["Skills to develop", gaps.map((g) => g.name).join(", ") || "None. You meet every target."],
          ["Identified gap", (() => { const g = gaps.filter((x) => x.level < 30 && x.importance >= 2).map((x) => x.name); return g.length ? `${g.join(", ")}: little or no evidence yet` : gaps[0] ? `${gaps[0].name} needs the most work` : "None"; })()],
          ["Recommended next step", <>Follow a structured roadmap that covers {gaps.slice(0, 3).map((g) => g.name).join(", ") || "advanced topics"}. {!s.roadmap && <button className="underline decoration-lime underline-offset-4" onClick={() => actions.go("roadmap")}>Build it now</button>}</>],
        ]}
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr]">
        <Card>
          <p className="label">You vs. what the role needs</p>
          <div className="mt-2 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radar} outerRadius="70%">
                <PolarGrid stroke={cc.grid} />
                <PolarAngleAxis dataKey="skill" tick={{ fontSize: 11, fill: cc.tick }} />
                <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                <Radar name="Needed" dataKey="Needed" stroke={cc.target} strokeDasharray="4 3" fill={cc.target} fillOpacity={0.04} />
                <Radar name="You" dataKey="You" stroke={cc.you} fill={cc.you} fillOpacity={0.28} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <div className="flex items-baseline justify-between"><p className="label">In order of priority</p><span className="text-[11px] text-muted">importance × points missing</span></div>
          <div className="mt-5 space-y-5">
            {ordered.map((g, i) => {
              const res = resourcesFor(g.name)[0];
              return (
                <div key={g.name}>
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-medium">{g.gap ? <span className="mr-2 font-mono text-xs text-muted">{i + 1}</span> : <Check className="mr-2 inline h-3.5 w-3.5 text-pine-2" />}{g.name}</span>
                    <span className="flex items-center gap-2">
                      <Tag tone={IMPORTANCE[g.importance].tone}>{IMPORTANCE[g.importance].label}</Tag>
                      <span className="font-mono text-xs text-muted">{g.level}/{g.target}</span>
                    </span>
                  </div>
                  <Meter value={g.level} target={g.target} />
                  <p className="mt-1.5 text-xs text-muted">
                    {g.evidence}
                    {g.gap > 0 && res && <> · <a className="text-pine-2 hover:underline" href={res.url} target="_blank" rel="noreferrer">{res.title}</a></>}
                  </p>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </>
  );
}
