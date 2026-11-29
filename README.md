<p align="center"><img src="src/app/icon.svg" width="64" alt="Harsh logo" /></p>

<h1 align="center">Harsh: find your direction in tech</h1>

<p align="center"><b>An AI career companion that helps students discover, plan and progress towards their dream technology career.</b><br/>
Built for the <i>Build Your Career AI Hackathon</i> by UnsaidTalks Education × Unstop · 29 November 2026</p>

---

## 1. 🌐 Live app

### **➡️ [ai-career-development-platform-rouge.vercel.app](https://ai-career-development-platform-rouge.vercel.app)**

Hosted on Vercel. No sign-up needed. Open it, click **Build my plan** (or **Try a sample student**) and follow the flow.

---

## 2. 🎥 Demo video: the full working flow

<a href="docs/harsh-demo.mp4"><img src="docs/demo-poster.jpg" alt="Demo video: Harsh's personalised dashboard" width="100%" /></a>

| | |
|---|---|
| ▶ **Watch (MP4, in this repo)** | **[docs/harsh-demo.mp4](docs/harsh-demo.mp4)** · 3 min 45 s · 1280×800 |
| ▶ **Watch (Google Drive)** | **[GOOGLE_DRIVE_VIDEO_LINK](GOOGLE_DRIVE_VIDEO_LINK)** |
| Recorded on | The real, running app with **live Gemini AI** (no mock data), with step captions on screen |

**What the video shows, in order**

| Time | Step | What happens |
|---|---|---|
| 0:00 | Landing | Motion hero ("career compass"), the problem, the 7 modules |
| 0:30 | **Onboarding** | Student **Harsh Mandaliya** creates a profile: education, interests, skills, goal "not sure", 10 h/week, 12 weeks |
| 0:50 | AI analysis | Gemini chooses the goal and estimates every skill from Harsh's own evidence |
| 0:52 | **Personal dashboard** | **Harsh's name is shown**: "HARSH, HERE'S YOUR WAY TO AI/ML ENGINEER", readiness score, Time-to-Ready slider, 7-step journey |
| 1:05 | 01 Career paths | AI matches with fit % (AI/ML Engineer, AI Engineer (GenAI), Data Scientist) and reasons |
| 1:15 | 02 Skill check | AI-written adaptive quiz, then the verified skill profile |
| 1:45 | 03 Skill gaps | Existing skills / skills to develop / identified gap, radar chart, priority list |
| 1:55 | 04 Roadmap | Weeks 1–3 … 10–12 plan with tasks, milestones and free resources; ticking tasks raises readiness live |
| 2:20 | 05 Projects | Beginner → advanced India-relevant projects; start and finish one |
| 2:35 | 06 Progress | Readiness over time, tasks, milestones, skill growth |
| 2:45 | 07 Opportunities | Readiness stage, checklist, resume lines, where to apply, **AI mock interview** with a score and a better answer |
| 3:20 | AI mentor | Chat that knows Harsh's gaps and plan |
| 3:30 | Light / dark mode | One click switches the whole app |

---

## 3. The problem

Students learn from scattered resources and generic roadmaps without knowing if they're making progress. They can't answer three questions:

1. **Where do I stand?** An honest picture of my skills today.
2. **What do I need?** The skills my target role actually requires.
3. **What do I do next?** A clear, personal plan I can follow.

**Harsh** (हर्ष, Hindi for "joy") answers all three, then keeps guiding the student as they grow, so career planning feels less like stress and more like progress.

## 4. Features: every module in the brief

| # | Module (from the brief) | What the platform does | Where AI is used |
|---|---|---|---|
| 0 | **User onboarding** | 3-step profile: education, interests, skills/resume, goal ("not sure" allowed), weekly hours, timeline | n/a |
| 1 | **Discover career paths** | Top-3 role matches with fit % and a personal reason; explore all 9 roles and switch any time | LLM matches interests + skill evidence against a role catalogue |
| 2 | **Assess skills** | Evidence-based estimate per skill, then an **adaptive quiz** (quiz result counts 60%, estimate 40%) | LLM estimates levels; LLM writes level-appropriate questions |
| 3 | **Identify skill gaps** | Existing skills, skills to develop, identified gap, next step, radar chart, priority (importance × points missing) | LLM analysis + transparent scoring |
| 4 | **Personalised roadmap** | Phases in prerequisite order, sized to the student's hours and weeks, with **tasks, milestones and free resources**; re-plans from current progress | LLM planning, grounded on curated resources |
| 5 | **Practical projects** | Beginner / intermediate / advanced projects aimed at the gaps, with build steps and what each proves | LLM recommendations |
| 6 | **Track progress** | Readiness over time, tasks, milestones, streaks, skill growth; tasks and projects raise skills live | Deterministic scoring |
| 7 | **Prepare for opportunities** | Readiness stage, weekly checklist, resume lines from the real profile, where to apply, **AI mock interviewer** (score /10 + stronger answer) | LLM generation + answer evaluation |
| + | **Innovation: Time-to-Ready simulator** | "If I study X hours a week, when will I be internship- or job-ready?" | Forecast from verified gaps |
| + | **AI mentor** | Chat that knows the student's readiness, gaps, roadmap and next task | LLM with the student's live data as context |
| + | **Light & dark mode** | Toggle on every screen; the hero stays cinematic-dark; remembered; follows the system by default | n/a |

### The brief's sample input → output, reproduced

All three scenarios are built in as one-click sample students, and **automated tests check them** (`tests/api.test.ts`):

| Brief example | Output |
|---|---|
| **1 · Career path:** B.Tech CSE 2nd yr, interests AI & problem solving, Python + basic maths, goal "not sure" | Paths: **AI/ML Engineer, Data Scientist** · Skills: Python, Mathematics for ML, Statistics, Machine Learning · Next: intro modules for both · Action: a beginner AI project |
| **2 · Skill gap:** Full Stack, HTML/CSS/JS, beginner | Existing: frontend · To develop: React, Node.js, REST APIs, SQL, Git · Gap: backend + databases · Next: structured roadmap |
| **3 · Roadmap:** AI/ML, Python + maths, 10 h/week, 12 weeks | **Weeks 1–3** Python & maths → **4–6** data analysis → **7–9** machine learning → **10–12** practical application |

### What makes it different
- **Evidence over self-rating.** Every skill level shows *why*, and the quiz can raise or lower it.
- **Adapts as you grow.** Tasks (+5/+8/+12) and projects (+10) update skills, readiness, gaps, forecast and mentor advice instantly; "Re-plan with my progress" rebuilds the roadmap.
- **No made-up links.** The AI may only use URLs from a curated list of free resources (CS50, Kaggle Learn, MDN, SQLBolt, Khan Academy, react.dev…). Anything else is removed on the server. This is covered by a test.
- **Resilient AI.** Gemini models are tried in order (`gemini-3.5-flash-lite` → `gemini-flash-lite-latest` → `gemini-3.5-flash`). If all fail, a built-in offline engine answers and the UI says so, so the demo never breaks.
- **Private by default.** No login and no database; progress is stored in the browser.

## 5. How it works (architecture)

```mermaid
flowchart LR
  U[Student] --> UI[Next.js + React UI]
  UI -- POST /api/ai --> API[API route: analyze · quiz · roadmap · projects · opportunities · evaluate · mentor]
  API --> P{Provider}
  P -- GEMINI_API_KEY --> G[Google Gemini Flash, fallback chain]
  P -- ANTHROPIC_API_KEY --> C[Anthropic Claude]
  P -- no key / error --> D[Offline rule engine]
  API <--> KB[(Knowledge base: 9 roles · 30 skills · resources · quiz bank · platforms)]
  API -- validate, clamp, ground URLs --> UI
  UI <--> LS[(localStorage)]
```

- `src/lib/ai.ts`: prompts, provider calls, model fallback and **server-side validation** of every AI response.
- `src/lib/score.ts`: readiness = Σ importance × min(level / target, 1) ÷ Σ importance; quiz blending; progress; forecast; streaks.
- `src/lib/knowledge.ts`: roles, required skills, learning order, resources, quiz bank, platforms.
- `src/lib/demo.ts`: offline engine. `src/lib/store.tsx`: state. `src/lib/theme.tsx`: light/dark.

## 6. Tech stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15.5 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4, Oswald / DM Sans / JetBrains Mono, Lucide icons, light + dark themes |
| Charts | Recharts |
| AI | Google Gemini API (free tier), optional Anthropic Claude API |
| Tests | Vitest: 33 automated tests |
| Hosting | Vercel |

## 7. AI tools, APIs and third-party services used

| Tool / service | How it is used |
|---|---|
| **Google Gemini API** (`gemini-3.5-flash-lite`, `gemini-flash-lite-latest`, `gemini-3.5-flash`) | Runtime AI for analysis, quiz, roadmap, projects, opportunities, interview feedback and mentor |
| **Anthropic Claude API** (`claude-opus-5-5`, optional) | Alternative runtime provider if `ANTHROPIC_API_KEY` is set |
| **Claude (Anthropic) via Claude Code** | AI pair-programmer during development: UI design implementation, code, automated tests, demo-recording script (see contributions below) |
| Vercel | Hosting |
| Linked learning resources | CS50, Kaggle Learn, MDN, SQLBolt, Khan Academy, freeCodeCamp, react.dev, NeetCode and others (links only) |
| Open-source libraries | Next.js, React, Tailwind CSS, Recharts, Lucide, Vitest, Playwright (demo recording) |

## 8. Run it locally

```bash
git clone https://github.com/Harsh-Mandaliya/ai-career-development-platform.git
cd ai-career-development-platform
npm install
cp .env.example .env.local      # add GEMINI_API_KEY (free: https://aistudio.google.com/apikey)
npm run dev                     # http://localhost:3000
npm test                        # 33 automated tests
node scripts/live-check.mjs http://localhost:3000   # runs every AI task against the live model
```

No key? The app still runs fully in **offline mode**.

**Deploy:** import the repo at [vercel.com/new](https://vercel.com/new), add `GEMINI_API_KEY` in *Settings → Environment Variables*, and deploy.

## 9. Testing

### Automated (Vitest, 33 tests, all passing)
- Scoring maths, quiz blending, progress gains, forecast, streaks
- Every API task end to end (analyze, quiz, roadmap, projects, opportunities, evaluate, mentor)
- The brief's three sample scenarios
- URL grounding (made-up links removed), Gemini model fallback, offline fallback
- Bad input (invalid JSON, missing task or payload → 400, never 500)
- Theme start-up logic (saved choice, system preference, invalid values)

### Manual testing (performed by Harsh)
- [x] Full student journey in **dark** and **light** mode, on the production build and the live site
- [x] Onboarding with a custom name: the name shows on the dashboard and sidebar
- [x] "Not sure" goal → AI picks a role; switching career paths re-runs the analysis
- [x] Quiz → verified levels; retake; stop mid-quiz
- [x] Roadmap: create, tick tasks (readiness rises), re-plan with progress, print to PDF
- [x] Projects: suggest, start, finish (+10 to skills), more ideas
- [x] Opportunities: pack, copy resume lines, mock-interview feedback, refresh
- [x] Mentor chat; reload keeps progress and theme
- [x] Mobile (375 px): no horizontal scroll, menus and toggles work
- [x] Browser console: 0 errors; network: no failed requests
- [x] `npm audit`: 0 vulnerabilities; `tsc` and ESLint clean

## 10. Project structure

```
src/app/page.tsx              screens: landing → onboarding → app
src/app/api/ai/route.ts       AI endpoint with offline fallback
src/components/               hero, landing, onboarding, shell, sections, ui
src/lib/                      ai, knowledge base, scoring, offline engine, state, theme
tests/                        Vitest suites
scripts/live-check.mjs        live check of every AI task
docs/harsh-demo.mp4           demo video
```

## 11. Roadmap after the hackathon
PDF resume parsing · GitHub/LinkedIn import · voice mock interviews · live internship matching · Hindi and regional languages · a placement-cell dashboard for colleges

---

## 12. Author & contributions

### 👤 Author: **Harsh Mandaliya** ([@Harsh-Mandaliya](https://github.com/Harsh-Mandaliya))
This project and submission are by Harsh Mandaliya.

| Area | Done by |
|---|---|
| Product idea, problem understanding, feature decisions and priorities | **Harsh** |
| Design direction: references (motion hero), brand name, colours, no-orange rule, light/dark requirement, UX feedback | **Harsh** |
| UI design and code implementation | **Claude** (AI pair-programmer), directed and reviewed by Harsh |
| AI prompts and integration | **Claude**, reviewed by Harsh |
| Deployment: GitHub, Vercel, API keys | **Harsh** |
| Manual testing | **Harsh** |
| Automated tests | **Claude** |
| Demo video | Recorded from the real app by a script written with Claude; reviewed by Harsh |
| Documentation and submission | **Harsh**, with Claude's help |

**Overall contribution (author's estimate): 60% Harsh · 40% AI (Claude by Anthropic).**

As the hackathon rules require, all AI tools used are disclosed in section 7.

<p align="center"><sub>Made with care in Ahmedabad for the Build Your Career AI Hackathon 2026.</sub></p>
