"use client";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { Moon, Sun } from "lucide-react";

export type Theme = "light" | "dark";
export const THEME_KEY = "harsh-theme";

/** Runs in <head> before first paint so the page never flashes the wrong theme. */
export const themeBootScript = `(function(){try{var t=localStorage.getItem("${THEME_KEY}");if(t!=="light"&&t!=="dark"){t=window.matchMedia&&window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark"}document.documentElement.setAttribute("data-theme",t)}catch(e){document.documentElement.setAttribute("data-theme","dark")}})();`;

const Ctx = createContext<{ theme: Theme; toggle: () => void }>({ theme: "dark", toggle: () => {} });

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    setTheme(document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark");
  }, []);

  const toggle = useCallback(() => {
    setTheme((cur) => {
      const next: Theme = cur === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {
        /* storage blocked: theme still switches for this visit */
      }
      return next;
    });
  }, []);

  return <Ctx.Provider value={{ theme, toggle }}>{children}</Ctx.Provider>;
}

export const useTheme = () => useContext(Ctx);

/** SVG chart libraries need real colour values, so charts read them from here. */
export function chartColors(theme: Theme) {
  return theme === "dark"
    ? { you: "#dcef6c", target: "#ecefe7", grid: "#24312b", tick: "#8e9a93", job: "#7fd1a8", intern: "#7fb0e6" }
    : { you: "#2d6b53", target: "#18211c", grid: "#e2ddd2", tick: "#5f6b64", job: "#2d6b53", intern: "#3b6ea8" };
}

export function ThemeToggle({ className = "", onDark = false }: { className?: string; onDark?: boolean }) {
  const { theme, toggle } = useTheme();
  const dark = theme === "dark";
  const base = onDark ? "border-cream/20 text-cream/80 hover:border-cream/50 hover:text-cream" : "border-line text-muted hover:border-ink/40 hover:text-ink";
  return (
    <button
      type="button"
      onClick={toggle}
      role="switch"
      aria-checked={dark}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Light mode" : "Dark mode"}
      className={`inline-flex h-9 items-center gap-2 rounded-full border px-3 text-xs font-medium transition ${base} ${className}`}
    >
      {dark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
      <span>{dark ? "Light" : "Dark"}</span>
    </button>
  );
}
