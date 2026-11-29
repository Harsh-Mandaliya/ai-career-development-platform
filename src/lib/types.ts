export type Importance = 1 | 2 | 3;

export interface Profile {
  name: string;
  education: string; // e.g. "B.Tech CSE, 3rd year"
  targetRole: string; // catalog role name or a custom role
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
  weeks: string; // e.g. "Week 1-2"
  goal: string;
  tasks: RoadmapTask[];
}

export interface Roadmap {
  phases: RoadmapPhase[];
  capstone: { title: string; description: string };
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
