export type Importance = 1 | 2 | 3;

export interface Profile {
  name: string;
  education: string; // e.g. "B.Tech CSE, 2nd year"
  targetRole: string; // catalog role name, a custom role, or "" for "not sure"
  interests: string;
  hoursPerWeek: number;
  weeks: number;
  background: string; // resume / skills / projects text
}

export interface Skill {
  name: string;
  level: number; // 0-100, current
  target: number; // 0-100, needed for the role
  importance: Importance;
  evidence: string; // why the AI estimated this level
  verified?: boolean; // level confirmed by the skill check
  quizScore?: number; // 0-100 from the skill check
}

export interface CareerMatch {
  role: string;
  fit: number; // 0-100
  why: string;
}

export interface Analysis {
  role: string; // the target role these skills are for (chosen by AI if the student was unsure)
  summary: string;
  strengths: string[];
  skills: Skill[];
  matches: CareerMatch[];
}

export interface QuizQuestion {
  id: string;
  skill: string;
  question: string;
  options: string[];
  answer: number; // index into options
  explanation: string;
}

export interface Resource {
  title: string;
  url: string;
}

export type TaskType = "learn" | "practice" | "project";

export interface RoadmapTask {
  id: string;
  title: string;
  type: TaskType;
  skill: string;
  resource?: Resource;
}

export interface RoadmapPhase {
  title: string;
  weeks: string; // e.g. "Week 1-3"
  focus: string; // learning focus, e.g. "Python and mathematics"
  activity: string; // suggested activity summary
  milestone: string; // what "done" looks like for this phase
  tasks: RoadmapTask[];
}

export interface Roadmap {
  phases: RoadmapPhase[];
  capstone: { title: string; description: string };
  hoursPerWeek: number;
  weeks: number;
}

export type ProjectLevel = "Beginner" | "Intermediate" | "Advanced";

export interface Project {
  id: string;
  title: string;
  level: ProjectLevel;
  description: string;
  skills: string[];
  steps: string[];
  outcome: string; // what it proves to a recruiter
}

export type ProjectStatus = "doing" | "done";

export interface InterviewQuestion {
  id: string;
  question: string;
  skill: string;
  hint: string;
}

export interface OpportunityPack {
  stage: "Foundation" | "Internship-ready" | "Job-ready";
  verdict: string;
  checklist: string[];
  resumeBullets: string[];
  platforms: { name: string; url: string; why: string }[];
  questions: InterviewQuestion[];
}

export interface AnswerFeedback {
  score: number; // 0-10
  strengths: string[];
  improve: string[];
  betterAnswer: string;
}

export interface HistoryPoint {
  at: string; // ISO date-time
  readiness: number;
  label: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export type AISource = "claude" | "gemini" | "demo";

export interface AIResponse<T> {
  data: T;
  source: AISource;
  note?: string;
}
