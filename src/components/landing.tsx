"use client";
import { ArrowRight, BarChart3, Briefcase, ClipboardCheck, Compass, Hammer, LineChart, Map, Timer, UserRound } from "lucide-react";
import { useApp } from "@/lib/store";
import { Hero, Reveal } from "./hero";
import { Button, Logo, Ring } from "./ui";

export const MODULES = [
  { n: "01", icon: Compass, t: "Discover career paths", d: "Matches you with tech roles based on what you enjoy and what you can already do, and explains why each one fits." },
  { n: "02", icon: ClipboardCheck, t: "Assess your skills", d: "A short quiz written for your level checks the estimate. Your answers count for more than guesses." },
  { n: "03", icon: BarChart3, t: "Identify skill gaps", d: "What you have, what's missing and what to learn first, ranked by how much each gap matters for the role." },
  { n: "04", icon: Map, t: "Personal roadmap", d: "Week-by-week plan built around the hours you really have, with milestones and free resources." },
  { n: "05", icon: Hammer, t: "Practical projects", d: "Beginner to advanced portfolio projects aimed at your gaps, with build steps." },
  { n: "06", icon: LineChart, t: "Track progress", d: "Every task and project updates your skills and your readiness score. Milestones, streaks and history." },
  { n: "07", icon: Briefcase, t: "Prepare for opportunities", d: "Honest readiness verdict, resume lines, where to apply, and mock interviews with feedback." },
  { n: "+", icon: Timer, t: "Time-to-ready (our idea)", d: "Move a slider to see when you'd be internship- or job-ready at 5, 10 or 20 hours a week." },
];

export function Landing() {
  const { s, actions } = useApp();
  const start = () => actions.setScreen(s.analysis ? "app" : "onboarding");

  return (
    <div className="min-h-screen">
      <Hero onStart={start} onSample={() => actions.setScreen("onboarding")} cta={s.analysis ? "Open dashboard" : "Start now"} />

      <div className="overflow-hidden border-b border-night bg-night py-3 text-cream/70">
        <div className="flex w-max animate-[marquee_40s_linear_infinite] gap-10 whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.2em]">
          {Array.from({ length: 2 }).flatMap((_, r) =>
            ["9 career paths", "30 skills mapped", "Adaptive skill check", "Week-by-week roadmap", "Portfolio projects", "Mock interviews", "Works offline", "No sign-up"].map((t) => (
              <span key={`${r}-${t}`} className="flex items-center gap-10">{t}<span className="text-lime">✕</span></span>
            )),
          )}
        </div>
      </div>

      <section id="problem" className="border-b border-line bg-card">
        <div className="mx-auto grid max-w-6xl divide-y divide-line px-5 md:grid-cols-3 md:divide-x md:divide-y-0">
          {[
            ["Where do I stand?", "An honest picture of your skills today, backed by evidence instead of self-rating."],
            ["What do I need?", "The skills your target role really asks for, and how far you are from each."],
            ["What do I do next?", "One clear next action, inside a plan that fits your week."],
          ].map(([q, a], i) => (
            <Reveal key={q} delay={i * 120} className="py-10 md:px-8 first:md:pl-0 last:md:pr-0">
              <p className="font-condensed text-6xl font-semibold text-pine-2/20">0{i + 1}</p>
              <h3 className="font-display mt-2 text-2xl">{q}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{a}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="how" className="mx-auto grid max-w-6xl items-center gap-14 px-5 py-24 lg:grid-cols-[1fr_1fr]">
        <div>
          <Reveal>
            <p className="label">How it works</p>
            <h2 className="font-display mt-3 max-w-md text-4xl">Four minutes in, you have a direction.</h2>
          </Reveal>
          <ol className="mt-10 space-y-7">
            {[
              [UserRound, "Tell us about you", "Education, interests, skills and the time you have. Paste a resume if you like."],
              [Compass, "See your matches", "Career paths that fit you, plus an estimate for every skill and the evidence behind it."],
              [ClipboardCheck, "Check your level", "A 2-minute quiz written for your level corrects the estimate."],
              [Map, "Follow your plan", "Roadmap, projects, progress and interview prep in one place, updating as you grow."],
            ].map(([Icon, t, d], i) => {
              const I = Icon as typeof Compass;
              return (
                <Reveal key={t as string} delay={i * 110}>
                  <li className="flex gap-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-pine/30 text-pine-2"><I className="h-[18px] w-[18px]" strokeWidth={1.75} /></span>
                    <div>
                      <h3 className="font-semibold"><span className="mr-2 font-mono text-xs text-muted">0{i + 1}</span>{t as string}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-muted">{d as string}</p>
                    </div>
                  </li>
                </Reveal>
              );
            })}
          </ol>
        </div>
        <Reveal delay={150}><Preview /></Reveal>
      </section>

      <section id="modules" className="night relative overflow-hidden border-y border-line py-24 text-cream">
        <div className="mx-auto max-w-6xl px-5">
          <p className="label !text-cream/60">What you get</p>
          <h2 className="font-display mt-3 max-w-2xl text-4xl">Seven tools that work together, plus one idea of our own.</h2>
          <div className="mt-12 grid gap-x-12 gap-y-9 sm:grid-cols-2">
            {MODULES.map((m, i) => (
              <Reveal key={m.n} delay={(i % 2) * 120}>
                <div className="group flex gap-5 border-t border-cream/15 pt-6 transition hover:border-lime/60">
                  <span className="w-7 shrink-0 font-mono text-xs text-lime">{m.n}</span>
                  <div>
                    <h3 className="flex items-center gap-2 text-lg font-semibold"><m.icon className="h-4 w-4 text-lime transition group-hover:rotate-12" strokeWidth={1.75} />{m.t}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-cream/70">{m.d}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20 text-center">
        <p className="font-display mx-auto max-w-3xl text-3xl leading-snug sm:text-4xl">
          A degree is where you start. <span className="italic text-pine-2">What you build next</span> decides where you go.
        </p>
        <Button size="lg" className="mt-8" onClick={start}>Find my direction <ArrowRight className="h-4 w-4" /></Button>
      </section>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-6 text-xs text-muted">
          <Logo size={22} />
          <span>Made for the Build Your Career AI Hackathon, 2026</span>
        </div>
      </footer>
    </div>
  );
}

function Preview() {
  const rows = [
    ["Weeks 1–3", "Python & maths"],
    ["Weeks 4–6", "Data analysis"],
    ["Weeks 7–9", "Machine learning"],
    ["Weeks 10–12", "Build & document"],
  ];
  return (
    <div className="rise relative" style={{ animationDelay: "100ms" }}>
      <div className="dots absolute -right-4 -top-4 -z-10 h-full w-full rounded-3xl" />
      <div className="rounded-3xl border border-line bg-card p-6 shadow-[0_20px_50px_-24px_rgba(24,33,28,.25)]">
        <div className="flex items-center gap-4">
          <Ring value={47} size={88} stroke={8} />
          <div>
            <p className="label">Aarav · B.Tech CSE, 2nd yr</p>
            <p className="font-display mt-1 text-xl">AI/ML Engineer</p>
            <p className="mt-0.5 text-sm text-pine-2">Internship-ready in about 9 weeks</p>
          </div>
        </div>
        <div className="mt-6 overflow-hidden rounded-xl border border-line">
          {rows.map(([w, f], i) => (
            <div key={w} className={`flex items-center justify-between px-4 py-2.5 text-sm ${i ? "border-t border-line" : ""} ${i === 0 ? "bg-pine-soft" : ""}`}>
              <span className="font-mono text-xs text-muted">{w}</span>
              <span className={i === 0 ? "font-medium text-pine-2" : ""}>{f}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-start gap-3 rounded-xl bg-night p-4 text-cream">
          <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-lime" />
          <p className="text-sm"><span className="text-cream/60">Next:</span> 10 Python exercises on functions and loops, about 2 hours</p>
        </div>
      </div>
    </div>
  );
}
