"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowDown, ArrowRight } from "lucide-react";
import { ThemeToggle } from "@/lib/theme";
import { Logo } from "./ui";

// The hero's centrepiece: a career compass. An orbiting dial of career paths,
// a needle that swings to the current match, and skills drifting around it.
const MATCHES = [
  { role: "AI/ML Engineer", fit: 82, angle: -38, next: "Linear algebra basics · 2h", skills: ["Python", "Statistics", "ML"] },
  { role: "Data Scientist", fit: 74, angle: 52, next: "Pandas: clean a real dataset · 3h", skills: ["Pandas", "SQL", "Stats"] },
  { role: "Full Stack Developer", fit: 61, angle: 148, next: "Build a REST API in Node · 4h", skills: ["React", "Node.js", "APIs"] },
  { role: "UI/UX Designer", fit: 55, angle: 232, next: "Run 5 user interviews · 2h", skills: ["Figma", "Research", "UI"] },
];
const RING_TEXT = "AI/ML ENGINEER · DATA SCIENTIST · FULL STACK · UI/UX DESIGN · CLOUD & DEVOPS · CYBERSECURITY · DATA ANALYST · SOFTWARE ENGINEER · ";

function useCountUp(target: number, ms = 900) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const from = 0;
    const tick = (t: number) => {
      const p = Math.min((t - start) / ms, 1);
      setV(Math.round(from + (target - from) * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return v;
}

export function Hero({ onStart, onSample, cta }: { onStart: () => void; onSample: () => void; cta: string }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const m = MATCHES[i];
  const fit = useCountUp(m.fit);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setI((x) => (x + 1) % MATCHES.length), 3200);
    return () => clearInterval(id);
  }, [paused]);

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setTilt({ x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 });
  };
  const words = ["Find", "your", "direction."];

  return (
    <section className="night relative isolate overflow-hidden text-cream" onMouseMove={onMove}>
      <div className="night-dots pointer-events-none absolute inset-0 -z-10" />

      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
        <Logo light />
        <nav className="hidden items-center gap-8 font-mono text-[11px] uppercase tracking-[0.18em] text-cream/60 md:flex">
          <a href="#how" className="hover:text-cream">How it works</a>
          <a href="#modules" className="hover:text-cream">What you get</a>
          <button onClick={onSample} className="hover:text-cream">Sample student</button>
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle onDark />
          <button onClick={onStart} className="rounded-full bg-lime px-4 py-2 text-xs font-semibold text-night transition hover:brightness-95">{cta}</button>
        </div>
      </header>

      <div className="mx-auto grid min-h-[640px] max-w-7xl items-center gap-6 px-5 pb-20 pt-4 lg:min-h-[calc(100vh-76px)] lg:grid-cols-[1fr_1.05fr]">
        {/* Copy */}
        <div className="relative z-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-cream/50">
            <span className="text-lime">01</span> &nbsp;—&nbsp; Your career compass
          </p>
          <h1 className="font-condensed mt-5 text-[64px] font-semibold uppercase leading-[0.9] sm:text-[96px] lg:text-[112px]">
            {words.map((w, k) => (
              <span key={w} className="word-in mr-4" style={{ animationDelay: `${120 + k * 140}ms` }}>
                {k === 2 ? <span className="text-lime">{w}</span> : w}
              </span>
            ))}
          </h1>
          <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.2em] text-cream/45">AI career companion · built for students</p>
          <p className="rise mt-6 max-w-md text-[16px] leading-relaxed text-cream/70" style={{ animationDelay: "550ms" }}>
            Not sure which tech career is yours? Harsh reads your background, checks what you actually know, and plans your next weeks around the time you really have.
          </p>
          <div className="rise mt-6 flex flex-wrap gap-2" style={{ animationDelay: "650ms" }}>
            {["Discover", "Assess", "Plan", "Progress", "Prepare"].map((t) => (
              <span key={t} className="rounded-full border border-cream/15 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.15em] text-cream/60">{t}</span>
            ))}
          </div>
          <div className="rise mt-9 flex flex-wrap items-center gap-5" style={{ animationDelay: "750ms" }}>
            <div>
              <p className="font-condensed text-4xl font-semibold">FREE</p>
              <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-cream/45">no sign-up</p>
            </div>
            <button onClick={onStart} className="group inline-flex h-12 items-center gap-2 rounded-full bg-lime px-6 text-sm font-semibold text-night transition hover:brightness-95">
              Build my plan <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </button>
            <button onClick={onSample} className="inline-flex h-12 items-center rounded-full border border-cream/20 px-5 text-sm text-cream/85 transition hover:border-cream/50">Try a sample student</button>
          </div>
        </div>

        {/* Compass */}
        <div className="relative mx-auto aspect-square w-full max-w-[560px]" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          <div className="absolute inset-0 transition-transform duration-300 ease-out" style={{ transform: `translate3d(${tilt.x * -14}px, ${tilt.y * -14}px, 0)` }}>
            <Dial />
          </div>

          {/* Needle */}
          <svg viewBox="0 0 400 400" className="pointer-events-none absolute inset-0">
            <g className="needle" style={{ transform: `rotate(${m.angle}deg)`, transformOrigin: "200px 200px" }}>
              <path d="M200 52 L207 200 L200 212 L193 200 Z" fill="#dcef6c" />
              <path d="M200 348 L205 200 L195 200 Z" fill="rgba(244,241,234,.25)" />
            </g>
            <circle cx="200" cy="200" r="7" fill="#0a110e" stroke="#dcef6c" strokeWidth="2" />
          </svg>

          {/* Centre card with HUD brackets */}
          <div className="absolute left-1/2 top-1/2 w-[56%] transition-transform duration-300 ease-out" style={{ transform: `translate(calc(-50% + ${tilt.x * 10}px), calc(-50% + ${tilt.y * 10}px))` }}>
            <Brackets>
              <div className="rounded-2xl border border-cream/10 bg-[#0d1713]/85 p-4 backdrop-blur-sm">
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-cream/45">Best match for Aarav</p>
                <div key={m.role} className="rise">
                  <p className="font-condensed mt-1 text-2xl font-semibold uppercase leading-tight sm:text-[28px]">{m.role}</p>
                  <div className="mt-3 flex items-end justify-between">
                    <div>
                      <p className="font-condensed text-5xl font-semibold leading-none text-lime">{fit}<span className="text-2xl">%</span></p>
                      <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.15em] text-cream/45">fit score</p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      {m.skills.map((s) => <span key={s} className="rounded-full bg-cream/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wide text-cream/75">{s}</span>)}
                    </div>
                  </div>
                  <div className="mt-3 h-1 overflow-hidden rounded-full bg-cream/10"><div className="h-1 rounded-full bg-lime transition-all duration-700" style={{ width: `${fit}%` }} /></div>
                </div>
              </div>
            </Brackets>
          </div>

          {/* Callout pill */}
          <div key={`c-${i}`} className="rise absolute bottom-[13%] right-[2%] hidden items-center gap-2 sm:flex">
            <span className="h-px w-10 bg-cream/30" />
            <span className="relative flex h-2.5 w-2.5"><span className="pulse-ring absolute inset-0 rounded-full bg-lime" /><span className="relative h-2.5 w-2.5 rounded-full bg-lime" /></span>
            <span className="rounded-full bg-sky px-3 py-1.5 text-[11px] font-medium text-white shadow-lg shadow-sky/30">Next: {m.next}</span>
          </div>

          {/* Drifting skill chips */}
          {[
            { t: "Python", c: "left-[4%] top-[18%]", r: "-8deg", d: "0s" },
            { t: "SQL", c: "right-[6%] top-[12%]", r: "6deg", d: "1.2s" },
            { t: "React", c: "left-[0%] bottom-[22%]", r: "5deg", d: "2.1s" },
            { t: "Figma", c: "right-[0%] top-[46%]", r: "-5deg", d: "0.6s" },
            { t: "Git", c: "left-[22%] bottom-[4%]", r: "9deg", d: "1.7s" },
          ].map((x) => (
            <span key={x.t} className={`absolute ${x.c} transition-transform duration-300 ease-out`} style={{ transform: `translate3d(${tilt.x * 22}px, ${tilt.y * 22}px, 0)` }}>
              <span className="drift block rounded-md border border-cream/15 bg-cream/[0.06] px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-cream/70 backdrop-blur-sm" style={{ ["--r" as string]: x.r, animationDelay: x.d }}>{x.t}</span>
            </span>
          ))}

          {/* Role selector dots */}
          <div className="absolute -bottom-2 left-1/2 flex -translate-x-1/2 gap-2">
            {MATCHES.map((x, k) => (
              <button key={x.role} onClick={() => { setI(k); setPaused(true); }} aria-label={x.role} className={`h-1.5 rounded-full transition-all ${k === i ? "w-6 bg-lime" : "w-1.5 bg-cream/30 hover:bg-cream/60"}`} />
            ))}
          </div>
        </div>
      </div>

      <a href="#problem" className="absolute bottom-5 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-cream/40 hover:text-cream/70 md:flex">
        Scroll to explore <ArrowDown className="drift h-3.5 w-3.5" />
      </a>
    </section>
  );
}

function Dial() {
  const ticks = Array.from({ length: 72 }, (_, k) => k);
  return (
    <svg viewBox="0 0 400 400" className="h-full w-full">
      <defs>
        <path id="ring" d="M200,200 m-172,0 a172,172 0 1,1 344,0 a172,172 0 1,1 -344,0" />
        <radialGradient id="glow" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="rgba(220,239,108,.10)" /><stop offset="100%" stopColor="transparent" /></radialGradient>
      </defs>
      <circle cx="200" cy="200" r="190" fill="url(#glow)" />
      <g className="orbit">
        <circle cx="200" cy="200" r="190" fill="none" stroke="rgba(244,241,234,.10)" />
        {ticks.map((k) => (
          <line key={k} x1="200" y1={k % 6 === 0 ? 10 : 14} x2="200" y2="20" stroke={k % 6 === 0 ? "rgba(220,239,108,.7)" : "rgba(244,241,234,.22)"} strokeWidth={k % 6 === 0 ? 1.6 : 1} transform={`rotate(${k * 5} 200 200)`} />
        ))}
      </g>
      <g className="orbit-rev">
        <text fill="rgba(244,241,234,.45)" fontSize="10.5" letterSpacing="3.2" fontFamily="var(--font-jetbrains), monospace">
          <textPath href="#ring">{RING_TEXT}{RING_TEXT.slice(0, 40)}</textPath>
        </text>
      </g>
      <circle cx="200" cy="200" r="150" fill="none" stroke="rgba(244,241,234,.08)" strokeDasharray="2 6" />
      <circle cx="200" cy="200" r="112" fill="none" stroke="rgba(244,241,234,.06)" />
      {["N", "E", "S", "W"].map((d, k) => (
        <text key={d} x="200" y="44" textAnchor="middle" fill="rgba(244,241,234,.55)" fontSize="11" fontFamily="var(--font-jetbrains), monospace" transform={`rotate(${k * 90} 200 200)`}>{d}</text>
      ))}
    </svg>
  );
}

function Brackets({ children }: { children: ReactNode }) {
  const c = "absolute h-4 w-4 border-lime/70";
  return (
    <div className="relative p-2">
      <span className={`${c} left-0 top-0 border-l border-t`} />
      <span className={`${c} right-0 top-0 border-r border-t`} />
      <span className={`${c} bottom-0 left-0 border-b border-l`} />
      <span className={`${c} bottom-0 right-0 border-b border-r`} />
      {children}
    </div>
  );
}

/** Fades content in when it scrolls into view. */
export function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setInView(true), io.disconnect()), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal ${inView ? "in" : ""} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}
