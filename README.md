# ✦ CareerPilot AI

**From career confusion to a clear, personalised plan.**
CareerPilot is an AI-powered career development platform. It helps students discover careers that suit them, check where their skills really stand, see their skill gaps, and follow a week-by-week learning roadmap with an AI mentor beside them.

> Built for the **Build Your Career AI Hackathon** (UnsaidTalks Education × Unstop).

---

## 🎥 Demo video

<!-- Replace with your video: drag the .mp4 into this README in the GitHub editor, or paste a YouTube link -->
**▶ [Watch the demo](VIDEO_LINK_HERE)**

🌐 **Live app:** [LIVE_LINK_HERE](LIVE_LINK_HERE)

---

## The problem

Most students in India choose a career by guesswork, peer pressure or YouTube. They can't answer three questions:

1. **Where do I stand** in terms of my skills?
2. **What skills do I need** for the career I want?
3. **What should I do next** to get there?

Generic course sites give everyone the same content. Career counsellors are expensive. Self-rating ("I know Python, 7/10") is unreliable.

## The solution: four steps

| Step | What happens | Where the AI is used |
|---|---|---|
| **1. Profile** | Paste a resume or list your skills, projects and interests. Not sure what you want? Choose *"suggest for me"*. | — |
| **2. AI analysis** | Top-3 **career matches** with a fit %, plus a **level for every required skill, estimated from evidence** in your profile, with the reason shown. | LLM reads the profile and scores each skill against a role rubric |
| **3. Adaptive skill check** | A short quiz **written by the AI for you**: easier questions where you're weak, interview-level ones where you're strong. Your results **override** the estimates. | LLM writes questions matched to each skill's level |
| **4. Roadmap + dashboard** | **Career Readiness Score**, a skill radar, prioritised gaps, a week-by-week roadmap within *your* hours/week, a capstone project and an **AI mentor chat** that knows your data. | LLM plans phases, tasks and projects; the mentor uses your live progress |

### What makes it different

- **🔍 Evidence-based, not self-rated.** Every skill level shows *why* ("Built a Flask app with SQLite"). The quiz then verifies it, and test results count 60% vs. 40% for the estimate.
- **🎯 Adaptive assessment.** The quiz difficulty follows each skill's estimated level.
- **🔗 No hallucinated links.** The AI is grounded on a curated catalog of free, trusted resources (Kaggle Learn, CS50, MDN, SQLBolt, NeetCode…). Any URL the model makes up is dropped on the server and replaced with a verified one.
- **📈 Progress that moves the needle.** Ticking off roadmap tasks raises the related skills and your readiness score live (learn +5, practice +8, project +12).
- **💬 Context-aware mentor.** The mentor sees your readiness, top gaps and next task, so its answers are specific to you.
- **🇮🇳 Built for Indian students.** Placement-focused roles and India-relevant project ideas (IPL analytics, UPI app for seniors, crop-yield prediction).
- **🛟 Never breaks in a demo.** With no API key, or if the AI fails, a built-in offline engine takes over, so the app always works.
- **🔒 Private by default.** No login, no database. Progress is saved in your browser.

## Architecture

```mermaid
flowchart LR
  U[Student] --> UI[Next.js React UI]
  UI -- "/api/ai (analyze, quiz, roadmap, mentor)" --> API[Next.js API route]
  API --> P{AI provider}
  P -- ANTHROPIC_API_KEY --> C[Claude]
  P -- GEMINI_API_KEY --> G[Gemini]
  P -- no key / error --> D[Offline engine]
  API <--> KB[(Curated knowledge base<br/>8 roles · 29 skills · free resources · quiz bank)]
  API -- validate + ground URLs --> UI
  UI <--> LS[(localStorage)]
```

- **Scoring** (`src/lib/score.ts`): `readiness = Σ importance × min(level / target, 1) / Σ importance`
- **AI tasks** (`src/lib/ai.ts`): structured JSON prompts, each validated and normalised on the server before it reaches the UI.
- **Knowledge base** (`src/lib/knowledge.ts`): roles, required skills with importance and target levels, resources, and an offline quiz bank.

## Tech stack

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Recharts · Anthropic SDK (Claude) / Gemini API

## Run locally

```bash
git clone <this-repo>
cd careerpilot-ai
npm install
cp .env.example .env.local   # add ANTHROPIC_API_KEY or GEMINI_API_KEY (optional)
npm run dev                  # open http://localhost:3000
```

No key? It still runs in **offline demo mode**. A free Gemini key from [Google AI Studio](https://aistudio.google.com/apikey) switches on the full AI experience.

### Deploy

Import the repo on [Vercel](https://vercel.com/new), add the same environment variable, and deploy.

## Project structure

```
src/
  app/page.tsx            # app flow & state
  app/api/ai/route.ts     # AI endpoint with offline fallback
  components/steps.tsx    # landing, profile, analysis, quiz
  components/dashboard.tsx# readiness, radar, gaps, roadmap, mentor
  lib/ai.ts               # prompts + provider calls + validation
  lib/knowledge.ts        # roles, skills, resources, quiz bank
  lib/score.ts            # readiness & progress maths
  lib/demo.ts             # offline engine
```

## Future scope

- PDF resume upload and LinkedIn/GitHub profile import
- Mock interviews with voice
- Live job and internship matching (Unstop, Internshala)
- Hindi and regional-language support
- Mentor/teacher dashboard for colleges to track cohorts
