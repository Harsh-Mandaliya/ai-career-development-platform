<p align="center"><img src="src/app/icon.svg" width="64" alt="Harsh logo" /></p>

<h1 align="center">Harsh: find your direction in tech</h1>

<p align="center"><b>An AI career companion that helps students discover, plan and progress towards their dream technology career.</b><br/>
Built for the <i>Build Your Career AI Hackathon</i> by UnsaidTalks Education × Unstop (29 Nov 2026).</p>

<p align="center">
  <a href="GOOGLE_DRIVE_VIDEO_LINK"><b>▶ Watch the demo video (Google Drive)</b></a> ·
  <a href="LIVE_APP_LINK"><b>Open the live app</b></a>
</p>

---

## 🎥 Demo video

> **Screen recording of the working project:** [GOOGLE_DRIVE_VIDEO_LINK](GOOGLE_DRIVE_VIDEO_LINK)
> *(The Drive link is shared as "Anyone with the link can view".)*

---

## The problem

Students often learn from scattered resources and generic roadmaps without knowing whether they are making progress. They can't answer three simple questions:

1. **Where do I stand?** An honest picture of my skills today.
2. **What do I need?** The skills my target role actually requires.
3. **What do I do next?** A clear, personal plan I can follow.

*Harsh* (हर्ष, Hindi for "joy") answers all three, then keeps guiding the student as they grow, so career planning feels less like stress and more like progress.

## How a student uses Harsh

```
Onboarding  →  Career paths  →  Skill check  →  Skill gaps  →  Roadmap  →  Projects  →  Progress  →  Opportunities
 (profile)      (AI matches)     (AI quiz)       (analysis)     (AI plan)    (AI ideas)   (dashboard)   (AI interview coach)
                                            ↑______________ AI mentor chat available everywhere ______________↑
```

| # | Module (from the brief) | What Harsh does | Where AI is used |
|---|---|---|---|
| 0 | **User onboarding** | 3-step profile: education, interests, skills/resume, career goal ("not sure" allowed), weekly hours, timeline | n/a |
| 1 | **Discover career paths** | Top-3 role matches with fit % and a reason written for *this* student; explore all 9 roles and switch at any time | LLM matches interests + skill evidence against a role catalogue |
| 2 | **Assess skills** | Every skill gets an evidence-based estimate, then an **adaptive quiz** checks it. The quiz result counts for 60%, the estimate for 40% | LLM estimates levels from evidence; LLM writes questions at the right difficulty |
| 3 | **Identify skill gaps** | Existing skills, skills to develop, identified gap and next step, plus a radar chart and a priority list (importance × points missing) | LLM analysis, plus a transparent scoring formula |
| 4 | **Personalised roadmap** | Phases ordered by prerequisites, sized to the student's hours and weeks, each with **tasks, milestones and free resources**. Re-plans from current progress | LLM planning, grounded on a curated resource list |
| 5 | **Practical projects** | Beginner / intermediate / advanced projects that target the student's gaps, with build steps and what each proves to a recruiter | LLM recommendations |
| 6 | **Track progress** | Readiness over time, tasks, milestones, streaks, skill growth. Finishing tasks and projects raises skill levels live | n/a (deterministic scoring) |
| 7 | **Prepare for opportunities** | Readiness stage, weekly prep checklist, resume lines built from the real profile, where to apply, and an **AI mock interviewer** that scores answers out of 10 and writes a stronger version | LLM generation + answer evaluation |
| + | **Innovation: Time-to-Ready simulator** | "If I study *X* hours a week, when will I be internship-ready or job-ready?" A slider gives an instant forecast with dates | Deterministic forecast from the verified gaps |
| + | **AI mentor** | Chat that knows the student's readiness, gaps, roadmap and next task, so its advice is specific | LLM with the student's live data as context |

### Reproducing the brief's sample input → output

All three sample scenarios from the problem statement are built in as one-click sample students, and **automated tests check them** (`tests/api.test.ts`):

| Brief example | Harsh's output |
|---|---|
| **1 · Career path:** B.Tech CSE 2nd yr, interests AI & problem solving, Python + basic maths, goal "not sure" | Paths: **AI/ML Engineer, Data Scientist** · Skills: Python, Mathematics for ML (linear algebra), Statistics, Machine Learning · Next step: introductory modules for both paths · Action: a beginner AI project |
| **2 · Skill gap:** Full Stack, HTML/CSS/JS, beginner | Existing: HTML & CSS, JavaScript · To develop: React, Node.js (backend), REST APIs, SQL (databases), Git · Gap: backend + databases · Next: structured roadmap |
| **3 · Roadmap:** AI/ML, Python + basic maths, 10 h/week, 12 weeks | **Weeks 1–3** Python & maths → **4–6** data analysis → **7–9** machine learning → **10–12** practical application (build and document an end-to-end project) |

## What makes it different

- **Evidence over self-rating.** Every skill level shows *why* it was given, and the quiz can raise or lower it.
- **Adapts as you grow.** Ticking a task (learn +5, practice +8, project +12) or finishing a project (+10) updates skills, readiness, gaps, forecasts and the mentor's advice straight away. "Re-plan with my progress" rebuilds the roadmap from the current state.
- **No made-up links.** The model may only use URLs from a curated catalogue of free resources (CS50, Kaggle Learn, MDN, SQLBolt, Khan Academy, react.dev…). Any other URL is removed on the server. This is covered by a test.
- **Never breaks during a demo.** If no API key is set, or the AI call fails or hits a quota, a built-in offline engine answers every request and the UI says so.
- **Light and dark mode.** A toggle on every screen. The hero stays cinematic and dark while the rest of the app switches. The choice is remembered, follows the system setting by default, and never flashes on load.
- **Private by default.** No login and no database. Progress is saved in the browser's `localStorage`.

## Architecture

```mermaid
flowchart LR
  U[Student] --> UI[Next.js + React UI]
  UI -- POST /api/ai --> API[API route: analyze · quiz · roadmap · projects · opportunities · evaluate · mentor]
  API --> P{Provider}
  P -- GEMINI_API_KEY --> G[Google Gemini Flash (auto fallback chain)]
  P -- ANTHROPIC_API_KEY --> C[Anthropic Claude]
  P -- no key / error --> D[Offline rule engine]
  API <--> KB[(Knowledge base: 9 roles · 30 skills · free resources · quiz bank · platforms)]
  API -- validate, clamp, ground URLs --> UI
  UI <--> LS[(localStorage)]
```

- `src/lib/ai.ts`: prompts, provider calls and **server-side validation** of every AI response (types, ranges, allowed skills, allowed URLs).
- `src/lib/score.ts`: readiness = Σ importance × min(level / target, 1) ÷ Σ importance; quiz blending; progress gains; time-to-ready forecast; streaks.
- `src/lib/knowledge.ts`: roles with required skills (importance and target level), learning order, resources, quiz bank, opportunity platforms.
- `src/lib/demo.ts`: offline engine used when the AI is unavailable.
- `src/lib/store.tsx`: app state, actions and persistence.

## Tech stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15.5 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4, Oswald / DM Sans / JetBrains Mono (Google Fonts), Lucide icons, light + dark themes |
| Charts | Recharts |
| AI | Google Gemini API (`gemini-3.5-flash-lite` → `gemini-flash-lite-latest` → `gemini-3.5-flash`, free tier), or the Anthropic Claude API via `@anthropic-ai/sdk` |
| Tests | Vitest (32 tests: scoring, every API task, bad input, the brief's examples, URL grounding, AI fallback, theme logic) |
| Quality | `npm run lint` and `tsc` clean, `npm audit`: 0 vulnerabilities |
| Hosting | Vercel |

## AI tools, APIs and third-party services used

As the submission guidelines require, here is everything this project uses:

| Tool / service | How it is used |
|---|---|
| **Google Gemini API**, models `gemini-3.5-flash-lite`, `gemini-flash-lite-latest`, `gemini-3.5-flash` (tried in order) | Default runtime AI: analysis, quiz, roadmap, projects, opportunities, interview feedback, mentor |
| **Anthropic Claude API**, model `claude-opus-5-5` (optional) | Alternative runtime provider if `ANTHROPIC_API_KEY` is set |
| **Claude Code** (AI coding assistant) | Used during development to help write and test code. Design decisions, the product idea, content review and testing were done by me |
| Vercel | Hosting the live demo |
| Free learning resources linked in the app | CS50, Kaggle Learn, MDN, SQLBolt, Khan Academy, freeCodeCamp, react.dev, NeetCode and others (links only, no content copied) |
| Open-source libraries | Next.js, React, Tailwind CSS, Recharts, Lucide, Vitest |

## Run it locally

```bash
git clone https://github.com/Harsh-Mandaliya/ai-career-development-platform.git
cd ai-career-development-platform
npm install
cp .env.example .env.local      # then add GEMINI_API_KEY (free: https://aistudio.google.com/apikey)
npm run dev                     # open http://localhost:3000
npm test                        # run the test suite
```

No key? The app still runs fully in **offline mode**, so evaluators can always try it.

### Deploy to Vercel

1. Import this repository at [vercel.com/new](https://vercel.com/new).
2. Add the environment variable `GEMINI_API_KEY` (or `ANTHROPIC_API_KEY`).
3. Deploy. The API route runs as a serverless function.

## Project structure

```
src/
  app/page.tsx              screens: landing → onboarding → app
  app/api/ai/route.ts       single AI endpoint with offline fallback
  components/landing.tsx    landing page
  components/onboarding.tsx 3-step profile + sample students
  components/shell.tsx      sidebar, mobile nav, AI mentor drawer
  components/sections-a.tsx overview, career paths, skill check, skill gaps
  components/sections-b.tsx roadmap, projects, progress, opportunities
  lib/                      ai, knowledge base, scoring, offline engine, state
tests/                      vitest suites
```

## Roadmap after the hackathon

- PDF resume parsing, plus GitHub/LinkedIn import as extra skill evidence
- Voice mock interviews
- Live internship listings matched to readiness
- Hindi and regional-language support
- A dashboard for college placement cells to see cohort readiness

## Author

**Harsh Mandaliya**: idea, product design, testing and submission.
