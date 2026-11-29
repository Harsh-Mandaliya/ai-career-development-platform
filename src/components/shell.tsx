"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { BarChart3, Briefcase, ClipboardCheck, Compass, Hammer, Home, LineChart, Map, MessageCircle, Pencil, Send, X } from "lucide-react";
import { useApp, type Section } from "@/lib/store";
import { ThemeToggle } from "@/lib/theme";
import { Button, Logo, Ring } from "./ui";

export const NAV: { id: Section; n: string; label: string; icon: typeof Home }[] = [
  { id: "overview", n: "", label: "Overview", icon: Home },
  { id: "careers", n: "01", label: "Career paths", icon: Compass },
  { id: "assessment", n: "02", label: "Skill check", icon: ClipboardCheck },
  { id: "gaps", n: "03", label: "Skill gaps", icon: BarChart3 },
  { id: "roadmap", n: "04", label: "Roadmap", icon: Map },
  { id: "projects", n: "05", label: "Projects", icon: Hammer },
  { id: "progress", n: "06", label: "Progress", icon: LineChart },
  { id: "opportunities", n: "07", label: "Opportunities", icon: Briefcase },
];

export function Shell({ children }: { children: ReactNode }) {
  const { s, score, provider, note, error, actions } = useApp();
  const [mentorOpen, setMentorOpen] = useState(false);
  const online = provider && provider !== "demo";

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[248px_1fr]">
      <aside className="sticky top-0 hidden h-screen flex-col border-r border-line bg-card px-4 py-5 lg:flex print:hidden">
        <button onClick={() => actions.setScreen("landing")} className="px-2 text-left" aria-label="Home"><Logo /></button>

        <div className="mt-6 flex items-center gap-3 rounded-xl bg-paper p-3">
          <Ring value={score} size={52} stroke={5} />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{s.profile.name || "Student"}</p>
            <p className="truncate text-xs text-muted">{s.profile.targetRole}</p>
          </div>
        </div>

        <nav className="mt-6 grid gap-0.5">
          {NAV.map((n) => {
            const active = s.section === n.id;
            return (
              <button key={n.id} onClick={() => actions.go(n.id)} className={`flex items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition ${active ? "bg-lime text-night" : "text-ink/70 hover:bg-cream/5 hover:text-ink"}`}>
                <n.icon className="h-4 w-4" strokeWidth={1.75} />
                <span className="flex-1">{n.label}</span>
                {n.n && <span className={`font-mono text-[10px] ${active ? "text-night/50" : "text-ink/30"}`}>{n.n}</span>}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto grid gap-3">
          <ThemeToggle className="w-full justify-center" />
          <button onClick={() => setMentorOpen(true)} className="flex items-center gap-3 rounded-xl border border-line p-3 text-left transition hover:border-pine">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-lime text-night"><MessageCircle className="h-4 w-4" /></span>
            <span>
              <span className="block text-sm font-semibold">Talk to your mentor</span>
              <span className="block text-xs text-muted">Knows your plan and progress</span>
            </span>
          </button>
          <div className="flex items-center justify-between px-1 text-[11px] text-muted">
            <span className="flex items-center gap-1.5" title={online ? "Live AI responses" : "No API key found, so built-in offline mode is running"}>
              <span className={`h-1.5 w-1.5 rounded-full ${online ? "bg-pine-2" : "bg-cream/30"}`} />
              {online ? "AI engine on" : "Offline mode"}
            </span>
            <button onClick={() => actions.setScreen("onboarding")} className="flex items-center gap-1 hover:text-ink"><Pencil className="h-3 w-3" /> Edit profile</button>
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-20 border-b border-line bg-paper/90 backdrop-blur lg:hidden print:hidden">
          <div className="flex items-center justify-between px-4 py-3">
            <button onClick={() => actions.setScreen("landing")} aria-label="Home"><Logo size={26} /></button>
            <div className="flex items-center gap-2">
              <ThemeToggle className="!h-8 !px-2.5" />
              <span className="rounded-full border border-line bg-card px-2.5 py-1 font-mono text-xs">{score}% ready</span>
            </div>
          </div>
          <nav className="flex gap-1.5 overflow-x-auto px-4 pb-3">
            {NAV.map((n) => (
              <button key={n.id} onClick={() => actions.go(n.id)} className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs ${s.section === n.id ? "border-lime bg-lime text-night" : "border-line bg-card text-ink/70"}`}>
                <n.icon className="h-3.5 w-3.5" strokeWidth={1.75} />{n.label}
              </button>
            ))}
          </nav>
        </header>

        <main className="mx-auto max-w-[1080px] px-4 pb-28 pt-8 sm:px-8 lg:px-12 lg:py-12">
          {(note || error) && (
            <div className={`mb-6 flex items-start justify-between gap-3 rounded-xl border p-3 text-sm ${error ? "border-brick/30 bg-brick-soft text-brick" : "border-line bg-sand text-ink/80"}`}>
              <span>{error ? `Something went wrong: ${error}. Please try again.` : note}</span>
              <button onClick={actions.dismissNote} aria-label="Dismiss"><X className="h-4 w-4" /></button>
            </div>
          )}
          <div key={s.section} className="rise">{children}</div>
        </main>
      </div>

      <button onClick={() => setMentorOpen(true)} className="fixed bottom-5 right-5 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-pine text-cream shadow-lg lg:hidden print:hidden" aria-label="Talk to your mentor">
        <MessageCircle className="h-6 w-6" />
      </button>
      <Mentor open={mentorOpen} onClose={() => setMentorOpen(false)} />
    </div>
  );
}

function Mentor({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { s, busy, actions } = useApp();
  const [q, setQ] = useState("");
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    box.current?.scrollTo({ top: box.current.scrollHeight, behavior: "smooth" });
  }, [s.chat, busy.mentor, open]);
  const prompts = ["What should I focus on this week?", "Which project will impress recruiters most?", "When should I start applying for internships?", "I only have an hour a day. How do I plan it?"];
  const send = (text: string) => {
    if (!text.trim() || busy.mentor) return;
    actions.ask(text.trim());
    setQ("");
  };

  return (
    <div className={`fixed inset-0 z-40 print:hidden ${open ? "" : "pointer-events-none"}`}>
      <div onClick={onClose} className={`absolute inset-0 bg-night/70 transition-opacity ${open ? "opacity-100" : "opacity-0"}`} />
      <div className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-paper shadow-2xl transition-transform duration-300 ${open ? "translate-x-0" : "translate-x-full"}`}>
        <div className="flex items-center justify-between border-b border-line bg-card px-5 py-4">
          <div>
            <p className="font-display text-lg">Your mentor</p>
            <p className="text-xs text-muted">Sees your gaps, roadmap and progress, so answers are about you</p>
          </div>
          <button onClick={onClose} className="rounded-full p-1.5 text-muted hover:bg-paper" aria-label="Close"><X className="h-5 w-5" /></button>
        </div>
        <div ref={box} className="flex-1 space-y-3 overflow-y-auto p-5">
          {s.chat.length === 0 && (
            <>
              <div className="max-w-[90%] rounded-2xl rounded-tl-sm bg-card px-4 py-3 text-sm leading-relaxed">
                Hi {s.profile.name.split(" ")[0] || "there"}. I&apos;ve looked at your profile and your plan for {s.profile.targetRole}. Ask me anything: what to study, which project to build, or how to get your first internship.
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                {prompts.map((x) => <button key={x} onClick={() => send(x)} className="rounded-full border border-ink/15 bg-card px-3 py-1.5 text-xs hover:border-pine">{x}</button>)}
              </div>
            </>
          )}
          {s.chat.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : ""}`}>
              <div className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${m.role === "user" ? "rounded-tr-sm bg-pine text-cream" : "rounded-tl-sm bg-card"}`}>{m.content}</div>
            </div>
          ))}
          {busy.mentor && <div className="w-fit rounded-2xl rounded-tl-sm bg-card px-4 py-2.5 text-sm text-muted">Thinking…</div>}
        </div>
        <form className="flex gap-2 border-t border-line bg-card p-4" onSubmit={(e) => { e.preventDefault(); send(q); }}>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type your question…" className="min-w-0 flex-1 rounded-full border border-line bg-paper px-4 py-2.5 text-sm outline-none focus:border-pine" />
          <Button type="submit" disabled={!q.trim()} loading={busy.mentor} className="w-10 !px-0">{!busy.mentor && <Send className="h-4 w-4" />}</Button>
        </form>
      </div>
    </div>
  );
}
