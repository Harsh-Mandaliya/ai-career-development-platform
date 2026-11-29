"use client";
import type { ReactNode } from "react";
import { Loader2 } from "lucide-react";

export function Logo({ light = false, size = 30 }: { light?: boolean; size?: number }) {
  return (
    <span className={`flex items-center gap-2.5 ${light ? "text-cream" : "text-ink"}`}>
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
        <rect width="32" height="32" rx="9" fill={light ? "#f4f1ea" : "#1f4b3a"} />
        <circle cx="16" cy="16" r="9.5" fill="none" stroke={light ? "#1f4b3a" : "#f4f1ea"} strokeWidth="1.6" />
        <path d="M20.6 11.4 17.4 17.4 11.4 20.6 14.6 14.6Z" fill="#dcef6c" stroke={light ? "#1f4b3a" : "none"} strokeWidth="0.6" />
        <circle cx="16" cy="16" r="1.4" fill={light ? "#f4f1ea" : "#1f4b3a"} />
      </svg>
      <span className="font-condensed text-[24px] font-semibold uppercase leading-none tracking-wide">harsh</span>
    </span>
  );
}

export function Card({ children, className = "", tone = "white" }: { children: ReactNode; className?: string; tone?: "white" | "pine" | "sand" | "plain" }) {
  const t = { white: "border-line bg-card", pine: "hud night border-[#24473a] text-cream", sand: "border-line bg-sand", plain: "border-line bg-transparent" }[tone];
  return <div className={`rounded-2xl border p-5 sm:p-6 ${t} ${className}`}>{children}</div>;
}

export function Button({
  children,
  onClick,
  variant = "primary",
  disabled,
  loading,
  type = "button",
  className = "",
  size = "md",
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "outline" | "ghost" | "light" | "lime";
  disabled?: boolean;
  loading?: boolean;
  type?: "button" | "submit";
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const styles = {
    primary: "bg-lime text-night hover:brightness-95",
    outline: "border border-ink/20 bg-transparent text-ink hover:border-ink/50",
    ghost: "text-muted hover:bg-ink/5 hover:text-ink",
    light: "bg-cream text-night hover:bg-white",
    lime: "bg-lime text-night hover:brightness-95",
  }[variant];
  const sizes = { sm: "h-8 px-3 text-xs", md: "h-10 px-4 text-sm", lg: "h-12 px-6 text-[15px]" }[size];
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-full font-medium transition active:translate-y-px disabled:cursor-not-allowed disabled:opacity-45 ${styles} ${sizes} ${className}`}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}

type Tone = "neutral" | "pine" | "sky" | "brick" | "lime" | "sand";
export function Tag({ children, tone = "neutral" }: { children: ReactNode; tone?: Tone }) {
  const t: Record<Tone, string> = {
    neutral: "bg-ink/[0.06] text-ink/75",
    pine: "bg-pine-soft text-pine-2",
    sky: "bg-sky-soft text-sky",
    brick: "bg-brick-soft text-brick",
    lime: "bg-lime text-night",
    sand: "bg-sand text-ink/80",
  };
  return <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-0.5 text-[11px] font-medium ${t[tone]}`}>{children}</span>;
}

export function PageHead({ num, kicker, title, intro, actions }: { num?: string; kicker: string; title: ReactNode; intro?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-5 border-b border-line pb-6">
      <div className="max-w-2xl">
        <p className="label">{num && <span className="text-pine-2">{num} / </span>}{kicker}</p>
        <h1 className="font-condensed mt-3 text-[34px] font-semibold uppercase leading-[0.95] text-ink sm:text-[46px]">{title}</h1>
        {intro && <p className="mt-2 text-[15px] leading-relaxed text-muted">{intro}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2 print:hidden">{actions}</div>}
    </div>
  );
}

export function Empty({ icon, title, text, action }: { icon: ReactNode; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="dots flex flex-col items-center rounded-2xl border border-dashed border-ink/20 px-6 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-pine text-cream">{icon}</div>
      <h3 className="font-display mt-4 text-xl font-medium">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-muted">{text}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function ringColor(v: number) {
  return v >= 80 ? "var(--ring-good)" : v >= 60 ? "var(--ring-mid)" : "var(--ring-low)";
}

export function Ring({ value, size = 140, label, stroke = 10, light = false }: { value: number; size?: number; label?: string; stroke?: number; light?: boolean }) {
  const r = (size - stroke - 2) / 2;
  const c = 2 * Math.PI * r;
  const color = light ? "#dcef6c" : ringColor(value);
  return (
    <div className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} fill="none" style={{ stroke: light ? "rgba(244,241,234,.15)" : "var(--track)" }} />
        <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c - (c * value) / 100} style={{ stroke: color, transition: "stroke-dashoffset 0.9s cubic-bezier(.2,.8,.2,1), stroke 0.3s" }} />
      </svg>
      <div className="absolute text-center">
        <div className={`font-display font-medium leading-none ${light ? "text-cream" : "text-ink"}`} style={{ fontSize: size / 4.2 }}>
          {value}
          <span style={{ fontSize: size / 9 }}>%</span>
        </div>
        {label && <div className={`mt-1 text-[11px] ${light ? "text-cream/60" : "text-muted"}`}>{label}</div>}
      </div>
    </div>
  );
}

export function Meter({ value, target, thin = false }: { value: number; target?: number; thin?: boolean }) {
  const h = thin ? "h-1.5" : "h-2";
  const met = target !== undefined && value >= target;
  return (
    <div className={`relative w-full rounded-full bg-[var(--track)] ${h}`}>
      <div className={`${h} rounded-full transition-all duration-700 ${met ? "bg-pine-2" : "bg-sky"}`} style={{ width: `${Math.min(value, 100)}%` }} />
      {target !== undefined && <div className="absolute -top-[5px] h-[18px] w-0.5 bg-ink" style={{ left: `${target}%` }} title={`Target ${target}`} />}
    </div>
  );
}

export function Figure({ label, value, note, accent = false }: { label: string; value: ReactNode; note?: ReactNode; accent?: boolean }) {
  return (
    <div className={`rounded-2xl border p-4 ${accent ? "hud border-lime/30 bg-[#0f1d17] text-cream" : "border-line bg-card"}`}>
      <p className={`text-xs ${accent ? "text-cream/70" : "text-muted"}`}>{label}</p>
      <p className="font-display mt-1 text-3xl font-medium">{value}</p>
      {note && <p className={`mt-0.5 text-xs ${accent ? "text-cream/60" : "text-muted"}`}>{note}</p>}
    </div>
  );
}

export function Working({ title, text }: { title: string; text?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-5 py-24 text-center">
      <div className="relative h-16 w-16">
        <svg viewBox="0 0 64 64" className="h-16 w-16 animate-[spin_3s_linear_infinite]">
          <circle cx="32" cy="32" r="28" fill="none" strokeWidth="3" style={{ stroke: "var(--track)" }} />
          <path d="M32 4a28 28 0 0 1 28 28" fill="none" strokeWidth="3" strokeLinecap="round" style={{ stroke: "var(--ring-good)" }} />
        </svg>
        <svg viewBox="0 0 32 32" className="absolute inset-4 h-8 w-8"><path d="M22 10 18 18 10 22 14 14Z" style={{ fill: "var(--ring-good)" }} /></svg>
      </div>
      <p className="font-display text-2xl font-medium">{title}</p>
      <p className="max-w-sm text-sm text-muted">{text ?? "Reading your profile and working out your next steps…"}</p>
    </div>
  );
}

export const field =
  "w-full rounded-xl border border-line bg-card px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-ink/35 focus:border-pine focus:ring-4 focus:ring-pine/10";
