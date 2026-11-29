<p align="center"><img src="src/app/icon.svg" width="72" alt="Harsh logo" /></p>

<h1 align="center">Harsh: AI-Powered Career Development Platform</h1>

<p align="center">
An AI career companion that understands a student's background, skills and interests, then turns career confusion into a clear, personal, week-by-week plan, from the first skill check to the first interview.
</p>

<p align="center">
  <a href="https://ai-career-development-platform-rouge.vercel.app"><img alt="Live app" src="https://img.shields.io/badge/Live%20app-Open-dcef6c?style=for-the-badge&labelColor=0a110e"></a>
  <a href="docs/harsh-demo.mp4"><img alt="Demo video" src="https://img.shields.io/badge/Demo-MP4-7fd1a8?style=for-the-badge&labelColor=0a110e"></a>
  <img alt="Tests" src="https://img.shields.io/badge/tests-33%20passing-7fd1a8?style=for-the-badge&labelColor=0a110e">
  <img alt="Build" src="https://img.shields.io/badge/build-0%20warnings-7fd1a8?style=for-the-badge&labelColor=0a110e">
</p>

<p align="center"><sub>Build Your Career AI Hackathon · UnsaidTalks Education × Unstop · 29 November 2026</sub></p>

---

## 🌐 Live app

### ➡️ **[ai-career-development-platform-rouge.vercel.app](https://ai-career-development-platform-rouge.vercel.app)**

**How to use it**
1. Open the link and click **Build my plan**, or **Try a sample student** to skip typing.
2. Fill in your name, education, interests and skills (or paste your resume).
3. Pick a career goal, or choose **"Not sure yet"** and let the AI suggest one. Set your weekly study hours and timeline.
4. Follow your dashboard: **Career paths → Skill check → Skill gaps → Roadmap → Projects → Progress → Opportunities**.
5. Use the **mentor chat** any time, and the **Light / Dark** toggle to switch themes.

No sign-up and no install. Works on desktop and mobile.

---

## 🎥 Demo video

<a href="docs/harsh-demo.mp4"><img src="docs/demo-poster.jpg" alt="Demo video: click to play" width="100%" /></a>

| | |
|---|---|
| ▶ **Watch** | **[docs/harsh-demo.mp4](docs/harsh-demo.mp4)** · Google Drive copy: **[GOOGLE_DRIVE_VIDEO_LINK](GOOGLE_DRIVE_VIDEO_LINK)** |
| ⏱ **Length · format** | 3 min 45 s · MP4 · 1280×800 · on-screen captions |
| 👤 **Student in the video** | Harsh Mandaliya, B.Tech CSE 2nd year, goal "not sure", 10 h/week, 12 weeks |
| 🧩 **What it covers** | Onboarding → personal dashboard (name shown) → all 7 modules → AI mock interview → AI mentor → light/dark mode |
| 🤖 **AI** | Recorded on the real running app with **live Google Gemini** responses, no mock data |

---

## ❓ The problem and what we solve

> **Problem statement:** provided by the **Build Your Career AI Hackathon** (UnsaidTalks Education × Unstop): *build an AI-powered career development platform that helps students discover, plan and progress towards their desired technology careers.*

Students learn from scattered tutorials and generic roadmaps without knowing whether they're making progress. Harsh answers the three questions every student has:

| Question | The problem today | What Harsh does |
|---|---|---|
| **Where do I stand?** | Self-rating ("Python 7/10") is unreliable | Estimates every skill **from evidence** in the profile, then **verifies it with an adaptive AI quiz** |
| **What do I need?** | Generic lists that ignore the student's goal | Shows what *their* target role needs, **ranked by how much each gap matters** |
| **What do I do next?** | Course-hopping with no plan | Gives **one clear next action** inside a week-by-week plan built around **their real study hours** |

### 💡 Why "Harsh"?
**Harsh** is the author's own name, and in Hindi **हर्ष means joy**. That's the goal of the platform: career planning should feel like progress, not stress. It doesn't hand out a one-time plan; it **keeps adapting as the student grows**. Every task, quiz and project updates the skills, the readiness score and the advice.

---

## 🧩 Core modules

| # | Module | In short |
|---|---|---|
| 0 | **Onboarding** | A 3-step profile: background, skills, interests, goal, weekly hours |
| 1 | **Discover career paths** | Top-3 AI matches with a fit % and a personal reason |
| 2 | **Assess skills** | Evidence-based estimate plus an adaptive AI quiz (quiz counts 60%) |
| 3 | **Skill-gap analysis** | Existing skills, skills to develop, identified gap, radar chart |
| 4 | **Personalised roadmap** | Phases with tasks, milestones and free resources, sized to the student's time |
| 5 | **Practical projects** | Beginner → advanced portfolio projects aimed at the gaps |
| 6 | **Track progress** | Readiness over time, milestones, streaks, skill growth |
| 7 | **Prepare for opportunities** | Readiness stage, resume lines, where to apply, interview prep |

---

## 🚀 Beyond the brief: what we added

| Feature | What it does |
|---|---|
| ⏱️ **Time-to-Ready simulator** | Move a slider (5 / 10 / 20 h a week) to see the date you'd be internship-ready and job-ready |
| 🎤 **AI mock interviewer** | Answer real interview questions and get a score out of 10, fixes and a model answer |
| 💬 **AI mentor chat** | A chat that already knows your gaps, roadmap and next task |
| 📈 **Live adaptivity** | Ticking tasks or finishing projects instantly updates skills, readiness and the plan |
| 🔗 **Real links only** | The AI can only recommend curated free resources; made-up links are removed |
| 🛟 **Never-break AI** | Automatic Gemini model fallback, plus an offline engine if the AI is unavailable |
| 🧭 **Motion hero + light/dark mode** | A cinematic "career compass" landing page and a theme toggle on every screen |

---

## ✅ The brief's sample input → our output

| Brief example | Input | Our output |
|---|---|---|
| **1 · Career path** | B.Tech CSE 2nd yr · AI, problem solving · Python, basic maths · goal *not sure* | **AI/ML Engineer, Data Scientist** · skills: Python, Statistics, Maths for ML, ML · next: a beginner AI project |
| **2 · Skill gap** | Full Stack · HTML, CSS, JavaScript · beginner | Existing: frontend · develop: React, Node.js, APIs, SQL, Git · gap: **backend + databases** |
| **3 · Roadmap** | AI/ML · Python, maths · 10 h/week · 12 weeks | **Weeks 1–3** Python & maths → **4–6** data analysis → **7–9** ML → **10–12** practical project |

All three are built in as one-click sample students and checked by automated tests.

---

## ⚙️ How it works

### Student journey
```mermaid
flowchart LR
  A([Student]) --> B[Onboarding<br/>profile · goal · hours]
  B --> C{{Gemini AI<br/>analysis}}
  C --> D[Career paths<br/>fit %]
  D --> E[Adaptive<br/>skill quiz]
  E --> F[Skill gaps<br/>radar]
  F --> G[AI roadmap<br/>tasks · milestones]
  G --> H[Projects]
  H --> I[Progress<br/>readiness]
  I --> J[Opportunities<br/>mock interview]
  I -. tasks and projects<br/>update skills .-> F
  G -. re-plan with<br/>progress .-> G
  M[[AI mentor chat]] -.-> D
  M -.-> G
  M -.-> J
```

### System architecture
```mermaid
flowchart LR
  subgraph Browser
    UI[Next.js + React UI<br/>light / dark]
    LS[(localStorage<br/>profile and progress)]
  end
  subgraph Vercel
    API["/api/ai route<br/>analyze · quiz · roadmap · projects<br/>opportunities · evaluate · mentor"]
    V[Validator<br/>types · ranges · allowed links]
    KB[(Knowledge base<br/>9 roles · 30 skills · resources)]
    OFF[Offline engine]
  end
  G1[Gemini 3.5 Flash Lite] --- G2[Gemini Flash Lite latest] --- G3[Gemini 3.5 Flash]
  UI <--> LS
  UI -- request --> API
  API <--> KB
  API -- prompt --> G1
  G1 -. busy / slow .-> G2 -. busy / slow .-> G3
  G1 -- JSON --> V
  G2 -- JSON --> V
  G3 -- JSON --> V
  API -. all models fail .-> OFF
  V --> UI
  OFF --> UI
```

**In one line:** the UI sends the student's profile to the API → the API builds a prompt with the knowledge base → Gemini answers (trying the next model if one is busy) → every answer is **validated on the server** → the UI shows it. If the AI is unavailable, the offline engine answers instead.

---

## 🛠️ Tech stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15.5 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4, Oswald · DM Sans · JetBrains Mono, Lucide icons, light + dark themes |
| Charts | Recharts 3 |
| Backend | Next.js API route (serverless on Vercel) |
| AI | Google Gemini API |
| Data | Browser localStorage (no sign-up, private by default) |
| Testing | Vitest (automated), manual test plan |
| Code quality | ESLint 10, TypeScript strict, `npm audit` 0 vulnerabilities |
| Hosting | Vercel (auto-deploy from GitHub) |

---

## 🤖 AI tools, APIs and third-party services used

| Tool / service | Used for |
|---|---|
| **Google Gemini API** (`gemini-3.5-flash-lite`, `gemini-flash-lite-latest`, `gemini-3.5-flash`) | All runtime AI: career analysis, quiz, roadmap, projects, opportunities, interview feedback, mentor |
| **Google AI Studio** | Creating the Gemini API key |
| **Claude (Anthropic) via Claude Code** | AI assistant during development: UI design, prompting and integration, automated tests |
| **Vercel** | Hosting, serverless API, environment variables, auto-deploy |
| **GitHub** | Source code and version control |
| **Playwright** | Recording the demo video from the real app |
| **Learning resources (links only)** | CS50, Kaggle Learn, MDN, SQLBolt, Khan Academy, freeCodeCamp, react.dev, NeetCode and others |
| **Open-source libraries** | Next.js, React, Tailwind CSS, Recharts, Lucide, Vitest, ESLint |

---

## 💻 Run it locally

**You need:** Node.js 20+ and a free Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey).

```bash
# 1. Get the code
git clone https://github.com/Harsh-Mandaliya/ai-career-development-platform.git
cd ai-career-development-platform

# 2. Install
npm install

# 3. Add your key
cp .env.example .env.local
#    then open .env.local and set:  GEMINI_API_KEY=your_key_here

# 4. Start
npm run dev
#    open http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` then `npm start` | Production build and run |
| `npm test` | Run the automated tests |
| `npm run lint` | Check code quality |

No key? The app still runs fully in **offline mode**.

---

## 🧪 Testing

We followed the **SDLC** (Software Development Life Cycle) to build the product and the **STLC** (Software Testing Life Cycle) to test it.

### SDLC phases
| Phase | What we did |
|---|---|
| 1. Planning | Read the hackathon brief and scoring criteria; set the goal and the timeline |
| 2. Requirement gathering | Listed the 7 required modules, the 3 sample input/outputs and the submission rules |
| 3. Analysis | Defined the student journey, the readiness score and the AI tasks |
| 4. Design | UI direction (motion hero, light/dark, brand), system architecture, prompts |
| 5. Development | Built the modules, the AI integration and the offline fallback |
| 6. Testing | Manual and automated testing (below) |
| 7. Deployment | GitHub → Vercel with environment variables; fixed all build warnings |

### STLC phases
| Phase | What we did |
|---|---|
| 1. Requirement analysis | Turned every module and sample output into a testable requirement |
| 2. Test planning | Decided scope: functional, UI/UX, AI responses, error handling, mobile, themes |
| 3. Test case design | Wrote scenarios for each module (examples below) |
| 4. Environment setup | Local dev and production builds, the live Vercel site, desktop and mobile sizes |
| 5. Test execution | Ran every scenario manually; ran the automated suite |
| 6. Test closure | Logged and fixed bugs, re-tested, confirmed 0 console errors and 0 build warnings |

### Manual testing (done fully by Harsh)
| Area | Scenarios tested | Result |
|---|---|---|
| Onboarding | Custom name, all 3 steps, sample students, "not sure" goal, custom role | ✅ Pass |
| Career paths | Fit % and reasons shown; switching path re-runs the analysis | ✅ Pass |
| Skill check | Full quiz, correct/incorrect feedback, retake, stop mid-quiz | ✅ Pass |
| Skill gaps | Gap summary, radar chart, priority order | ✅ Pass |
| Roadmap | Matches the hours/weeks; ticking tasks raises readiness; re-plan; print | ✅ Pass |
| Projects | Suggest, start, finish (+10 to skills), more ideas | ✅ Pass |
| Progress | Chart, milestones, streak, skill growth | ✅ Pass |
| Opportunities | Pack, copy resume lines, mock-interview score, refresh | ✅ Pass |
| AI mentor | Answers use the student's own gaps and plan | ✅ Pass |
| Themes & mobile | Light/dark on every screen; 375 px phone, no horizontal scroll | ✅ Pass |
| Errors & persistence | Bad input returns 400; AI fallback; reload keeps progress and theme | ✅ Pass |

### Automated testing
- **Tool:** [Vitest](https://vitest.dev). Tests written with the help of **Claude** (AI assistant).
- **33 tests, all passing:** scoring maths, every API task, the brief's 3 sample outputs, link checking, Gemini model fallback, offline fallback, bad input, theme logic.
- Run them with `npm test`.

---

## 📁 Project structure

```
ai-career-development-platform/
├── src/
│   ├── app/
│   │   ├── page.tsx          → the screens: landing → onboarding → dashboard
│   │   ├── layout.tsx        → fonts, theme, page shell
│   │   └── api/ai/route.ts   → the backend: one API for all AI tasks
│   ├── components/           → the UI: hero, landing, onboarding, sidebar, all module screens
│   └── lib/
│       ├── ai.ts             → Gemini prompts, model fallback, answer validation
│       ├── knowledge.ts      → roles, skills, resources, quiz bank
│       ├── score.ts          → readiness score, progress, Time-to-Ready forecast
│       ├── demo.ts           → offline engine (works without AI)
│       ├── store.tsx         → app state, saved in the browser
│       └── theme.tsx         → light / dark mode
├── tests/                    → automated tests (Vitest)
├── scripts/                  → live AI check, demo-video recorder, deploy helper
├── docs/                     → demo video and images
└── vercel.json               → deployment settings
```

---

## 🔭 What's next (future enhancements)
- 📄 **Resume upload (PDF)** with automatic skill extraction
- 🔗 **GitHub and LinkedIn import** as extra skill evidence
- 🎙️ **Voice mock interviews** with spoken feedback
- 💼 **Live internship and job matching** based on readiness
- 🌐 **Hindi and regional languages**
- 👥 **Accounts and cloud sync** across devices
- 🏫 **College placement-cell dashboard** to track cohort readiness

---

## 👤 Author & contributions

<table>
<tr>
<td width="96"><img src="https://github.com/Harsh-Mandaliya.png" width="80" alt="Harsh Mandaliya" /></td>
<td><b>Harsh Mandaliya</b> · <a href="https://github.com/Harsh-Mandaliya">@Harsh-Mandaliya</a><br/>Author and owner of this project and submission.</td>
</tr>
</table>

| Work | Done by |
|---|---|
| Problem statement | **Hackathon**: UnsaidTalks Education × Unstop |
| Problem understanding and thinking bigger: turning the brief into a product vision, plus the extra features | **Harsh** |
| Planning and requirement gathering | **Harsh** |
| Backend and data: API setup, environment configuration, verifying the API and browser-storage data flow | **Harsh** |
| Gemini API key generation and configuration | **Harsh** |
| Deployment: GitHub, Vercel, build fixes | **Harsh** |
| Manual testing (full SDLC/STLC test pass) | **Harsh** |
| Design direction, feedback and final decisions | **Harsh** |
| UI design | **Claude** (AI assistant) |
| Prompting and AI integration | **Claude** (AI assistant) |
| Automated testing | **Claude** (AI assistant) |

**Overall contribution (author's estimate): 70% Harsh Mandaliya · 30% AI (Claude by Anthropic).**

<p align="center"><sub>Made with care in Ahmedabad, India · Build Your Career AI Hackathon 2026</sub></p>
