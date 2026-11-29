"use client";
import { Landing } from "@/components/landing";
import { Onboarding } from "@/components/onboarding";
import { Assessment, Careers, Gaps, Overview } from "@/components/sections-a";
import { OpportunitiesSection, ProgressSection, ProjectsSection, RoadmapSection } from "@/components/sections-b";
import { Shell } from "@/components/shell";
import { Working } from "@/components/ui";
import { AppProvider, useApp } from "@/lib/store";
import { ThemeProvider } from "@/lib/theme";

function App() {
  const { s, hydrated, progressLabel } = useApp();
  if (!hydrated) return <div className="min-h-screen" />;
  if (s.screen === "landing") return <Landing />;
  if (s.screen === "onboarding") return <Onboarding />;
  if (s.screen === "analyzing" || !s.analysis)
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Working title={progressLabel || "Reading your profile…"} text="Matching careers, estimating each skill from your evidence and working out your gaps." />
      </div>
    );

  const sections = {
    overview: <Overview />,
    careers: <Careers />,
    assessment: <Assessment />,
    gaps: <Gaps />,
    roadmap: <RoadmapSection />,
    projects: <ProjectsSection />,
    progress: <ProgressSection />,
    opportunities: <OpportunitiesSection />,
  };
  return <Shell>{sections[s.section]}</Shell>;
}

export default function Home() {
  return (
    <ThemeProvider>
      <AppProvider>
        <App />
      </AppProvider>
    </ThemeProvider>
  );
}
