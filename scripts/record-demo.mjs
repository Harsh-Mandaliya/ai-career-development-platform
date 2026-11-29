// Records a real walkthrough of the app (real Gemini AI) as an MP4-ready WebM.
import { chromium } from "playwright-core";

const BASE = process.argv[2] || "http://localhost:3301";
const OUT = process.argv[3] || "./out";
const W = 1280, H = 800;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch({ channel: "chrome", headless: true });
const context = await browser.newContext({ viewport: { width: W, height: H }, colorScheme: "dark", recordVideo: { dir: OUT, size: { width: W, height: H } } });
const page = await context.newPage();

// --- overlay: fake cursor + caption bar, added outside React's tree after hydration ---
async function overlay() {
  await page.evaluate(() => {
    if (document.getElementById("__demo_cursor")) return;
    const st = document.createElement("style");
    st.textContent = `#__demo_cursor{position:fixed;z-index:2147483647;width:22px;height:22px;margin:-4px 0 0 -4px;pointer-events:none;transition:transform .08s}
      #__demo_cursor svg{filter:drop-shadow(0 2px 3px rgba(0,0,0,.5))}
      #__demo_cursor.down{transform:scale(.82)}
      #__demo_cap{position:fixed;z-index:2147483646;left:50%;bottom:26px;transform:translateX(-50%);max-width:78%;padding:12px 20px;border-radius:14px;
        background:rgba(10,17,14,.92);color:#f4f1ea;font:500 15px/1.35 "DM Sans",system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.35);border:1px solid rgba(220,239,108,.35);
        pointer-events:none;transition:opacity .35s;text-align:center}
      #__demo_cap b{color:#dcef6c;font-family:"JetBrains Mono",monospace;font-size:12px;letter-spacing:.12em;text-transform:uppercase;display:block;margin-bottom:2px}`;
    document.head.appendChild(st);
    const c = document.createElement("div");
    c.id = "__demo_cursor";
    c.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24"><path d="M4 2l16 9-7 2-3 7z" fill="#fff" stroke="#0a110e" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    document.body.appendChild(c);
    const cap = document.createElement("div");
    cap.id = "__demo_cap";
    cap.style.opacity = "0";
    document.body.appendChild(cap);
    window.addEventListener("mousemove", (e) => { c.style.left = e.clientX + "px"; c.style.top = e.clientY + "px"; }, true);
    window.addEventListener("mousedown", () => c.classList.add("down"), true);
    window.addEventListener("mouseup", () => c.classList.remove("down"), true);
  });
}
let mx = W / 2, my = H / 2;
async function caption(step, text) {
  await overlay();
  await page.evaluate(([s, t]) => {
    const el = document.getElementById("__demo_cap");
    el.innerHTML = (s ? `<b>${s}</b>` : "") + t;
    el.style.opacity = "1";
  }, [step, text]);
}
async function moveTo(x, y, steps = 18) {
  await page.mouse.move(x, y, { steps });
  mx = x; my = y;
}
async function click(locator, { pause = 350 } = {}) {
  await locator.scrollIntoViewIfNeeded();
  await sleep(150);
  const b = await locator.boundingBox();
  if (!b) throw new Error("not visible: " + locator);
  await moveTo(b.x + b.width / 2, b.y + b.height / 2);
  await sleep(pause);
  await page.mouse.down(); await sleep(70); await page.mouse.up();
  await sleep(300);
}
async function type(locator, text, delay = 45) {
  await click(locator, { pause: 200 });
  await page.keyboard.type(text, { delay });
}
async function scrollBy(dy, steps = 12) {
  for (let i = 0; i < steps; i++) { await page.mouse.wheel(0, dy / steps); await sleep(45); }
  await sleep(350);
}
async function setRange(locator, value) {
  const b = await locator.boundingBox();
  const min = Number(await locator.getAttribute("min")), max = Number(await locator.getAttribute("max"));
  const x = b.x + ((value - min) / (max - min)) * b.width;
  await moveTo(b.x + b.width * 0.2, b.y + b.height / 2); await sleep(200);
  await page.mouse.down(); await page.mouse.move(x, b.y + b.height / 2, { steps: 20 }); await page.mouse.up();
  await sleep(300);
}
const btn = (re) => page.getByRole("button", { name: re }).first();
const nav = (label) => page.locator("aside nav button", { hasText: label });

// ================= the walkthrough =================
await page.goto(BASE, { waitUntil: "networkidle" });
await sleep(1200);
await caption("Harsh · AI career companion", "An AI-powered career development platform: discover, plan and progress to your dream tech career.");
await moveTo(900, 380, 30);
await sleep(5200); // let the career compass orbit and swing between matches
await scrollBy(820); await sleep(1400);
await caption("The problem", "Every student asks: Where do I stand? What do I need? What do I do next?");
await scrollBy(900); await sleep(1800);
await caption("Seven modules + one idea", "Discover · Assess · Gaps · Roadmap · Projects · Progress · Opportunities, plus a Time-to-Ready simulator.");
await scrollBy(1100); await sleep(2200);
await page.evaluate(() => window.scrollTo({ top: 0, behavior: "smooth" })); await sleep(1200);

// Onboarding
await click(btn(/Build my plan/));
await sleep(700);
await caption("Step 1 · Onboarding", "The student creates a profile: name, education and interests.");
await type(page.getByPlaceholder("e.g. Aarav Mehta"), "Harsh Mandaliya", 70);
await type(page.getByPlaceholder("e.g. B.Tech Computer Science, 2nd year"), "B.Tech Computer Science, 2nd year", 30);
await type(page.getByPlaceholder(/AI, problem solving/), "Artificial intelligence, problem solving, building apps", 30);
await sleep(500);
await click(btn(/^Continue/));
await caption("Step 1 · What you know", "Skills, projects and courses become evidence. The AI uses only what the student writes.");
await type(page.locator("textarea"), "Skills: Python (loops, functions, lists), basic maths, HTML and CSS.\nProjects: a Python quiz game used by 20 classmates.\nCourses: NPTEL Programming in Python. Curious how ChatGPT works. No internships yet.", 12);
await sleep(600);
await click(btn(/^Continue/));
await caption("Step 1 · Goal & real time", "Not sure what to choose? The AI suggests the best fit, planned around the hours the student really has.");
await sleep(800);
await setRange(page.locator('input[type="range"]'), 10);
await page.locator("select").nth(1).selectOption({ label: "12 weeks" });
await sleep(700);
await click(btn(/Show me my direction/));
await caption("AI at work", "Gemini matches careers and estimates every skill from the student's own evidence…");
await page.locator("main h1").first().waitFor({ timeout: 60000 });
await overlay(); await sleep(800);

// Overview
await caption("Personal dashboard", "Harsh's name, AI-chosen goal, readiness score, Time-to-Ready forecast and the 7-step journey.");
await moveTo(640, 300); await sleep(2600);
const ttr = page.locator('input[type="range"]').first();
await setRange(ttr, 20); await sleep(1200); await setRange(ttr, 10); await sleep(900);
await scrollBy(500); await sleep(2000);

// 01 Career paths
await click(nav("Career paths"));
await caption("Module 1 · Discover career paths", "Top matches with a fit score and a reason written for this student.");
await sleep(2200); await scrollBy(420); await sleep(2200); await scrollBy(600); await sleep(1500);

// 02 Skill check
await click(nav("Skill check"));
await caption("Module 2 · Assess skills", "The AI writes a quiz at the student's level. Results count for 60% of each skill level.");
await sleep(1400);
await click(btn(/Start the 2-minute check/));
await page.locator("main h2").first().waitFor({ timeout: 60000 });
for (let i = 0; i < 12; i++) {
  const opts = page.locator("main button:has(span.font-mono)");
  if ((await opts.count()) < 4) break;
  await sleep(700);
  await click(opts.nth(i % 3 === 2 ? 1 : 0), { pause: 250 });
  await sleep(900);
  const next = page.getByRole("button", { name: /^(Next|See my results)/ }).first();
  if (!(await next.count())) break;
  const last = /results/i.test(await next.innerText());
  await click(next, { pause: 200 });
  if (last) break;
}
await caption("Verified skill profile", "Each AI estimate is checked by the quiz and can go up or down.");
await sleep(2600);

// 03 Gaps
await click(nav("Skill gaps"));
await caption("Module 3 · Skill-gap analysis", "Existing skills, skills to develop and the identified gap, with a radar chart and priority list.");
await sleep(2600); await scrollBy(560); await sleep(2600);

// 04 Roadmap
await click(nav("Roadmap"));
await caption("Module 4 · Personalised roadmap", "AI plans phases, tasks, milestones and free resources around 10 hours/week for 12 weeks.");
await sleep(900);
await click(btn(/Create my roadmap/));
await page.locator("main table").waitFor({ timeout: 60000 });
await sleep(2200); await scrollBy(420); await sleep(1000);
const boxes = page.locator('main input[type="checkbox"]');
for (let i = 0; i < 3; i++) { await click(boxes.nth(i), { pause: 250 }); await sleep(300); }
await caption("Progress updates live", "Ticking a task raises the related skill and the readiness score straight away.");
await sleep(1600); await scrollBy(500); await sleep(1800);

// 05 Projects
await click(nav("Projects"));
await caption("Module 5 · Practical projects", "Beginner, intermediate and advanced portfolio projects aimed at the student's gaps.");
await sleep(800);
await click(btn(/Suggest projects/));
await page.getByRole("button", { name: /starting this/ }).first().waitFor({ timeout: 60000 });
await sleep(2000);
await click(btn(/starting this/)); await sleep(700);
await click(btn(/Mark finished/)); await sleep(1200);
await scrollBy(380); await sleep(1600);

// 06 Progress
await click(nav("Progress"));
await caption("Module 6 · Track progress", "Readiness over time, tasks, milestones, streaks and skill growth.");
await sleep(2600); await scrollBy(520); await sleep(2400);

// 07 Opportunities
await click(nav("Opportunities"));
await caption("Module 7 · Prepare for opportunities", "Readiness stage, prep checklist, resume lines and where to apply.");
await sleep(800);
await click(btn(/Prepare my pack/));
await page.locator("main textarea").first().waitFor({ timeout: 60000 });
await sleep(2400); await scrollBy(500); await sleep(1500);
const answer = page.locator("main textarea").first();
await answer.scrollIntoViewIfNeeded(); await sleep(400);
await caption("AI mock interview", "The student answers; the AI scores it out of 10 and writes a stronger answer.");
await type(answer, "In my first year I built a Python quiz game. I used functions for each round and lists to store questions. 20 classmates played it, and fixing their bug reports taught me to test edge cases.", 18);
await click(btn(/Get feedback/));
await page.locator("main details").first().waitFor({ timeout: 60000 });
await sleep(800);
await page.locator("main details").first().scrollIntoViewIfNeeded();
await sleep(2600);

// Mentor
await click(btn(/Talk to your mentor/));
await caption("AI mentor", "A chat mentor that knows Harsh's gaps, roadmap and progress.");
await sleep(900);
await click(btn(/focus on this week/));
await page.locator(".whitespace-pre-wrap").nth(1).waitFor({ timeout: 60000 });
await sleep(4200);
await click(page.getByRole("button", { name: "Close" }));

// Light / dark
await click(nav("Overview"));
await caption("Light & dark mode", "One click switches the whole app; the choice is remembered.");
await sleep(1200);
await click(page.locator('aside [role="switch"]'));
await sleep(2600);
await click(nav("Roadmap")); await sleep(2200);
await click(page.locator('aside [role="switch"]'));
await sleep(1500);

// Finish
await click(nav("Overview"));
await caption("Harsh · AI-powered career development platform", "From career confusion to a clear, personal and actionable plan. Built for the Build Your Career AI Hackathon 2026.");
await sleep(4500);

const video = page.video();
await context.close();
await browser.close();
console.log("VIDEO:", await video.path());
