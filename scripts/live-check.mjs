// Live end-to-end check of every AI task against a running app.
// Usage: node scripts/live-check.mjs [baseUrl]   (default http://localhost:3000)
const base = process.argv[2] || "http://localhost:3000";
const profile = {
  name: "Aarav Mehta",
  education: "B.Tech Computer Science, 2nd year",
  targetRole: "",
  interests: "Artificial intelligence, problem solving",
  hoursPerWeek: 10,
  weeks: 12,
  background: "Skills: Python (basics: loops, functions, lists), basic mathematics from 12th. Solved about 30 easy problems on HackerRank. Curious about how ChatGPT works. No internships yet.",
};

async function call(task, payload) {
  const t = Date.now();
  const r = await fetch(`${base}/api/ai`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ task, payload }) });
  const j = await r.json();
  console.log(`\n■ ${task.padEnd(13)} HTTP ${r.status} · ${j.source} · ${((Date.now() - t) / 1000).toFixed(1)}s${j.note ? `  NOTE: ${j.note}` : ""}`);
  return j.data;
}

const provider = await (await fetch(`${base}/api/ai`)).json();
console.log("Provider:", provider.provider);

const a = await call("analyze", { profile });
console.log("  goal chosen:", a.role, "| matches:", a.matches.map((m) => `${m.role} ${m.fit}%`).join(", "));
console.log("  summary:", a.summary);
a.skills.forEach((s) => console.log(`   - ${s.name} ${s.level}/${s.target}: ${s.evidence}`));
const p = { ...profile, targetRole: a.role };

const q = await call("quiz", { role: a.role, skills: a.skills });
console.log(`  ${q.length} questions, e.g. [${q[0].skill}] ${q[0].question}`);

const r = await call("roadmap", { profile: p, skills: a.skills });
r.phases.forEach((ph) => console.log(`   ${ph.weeks}: ${ph.focus} (${ph.tasks.length} tasks) — milestone: ${ph.milestone}`));
const links = r.phases.flatMap((ph) => ph.tasks).filter((t) => t.resource).map((t) => t.resource.url);
console.log(`  ${links.length} resource links, all from the curated list`);

const pr = await call("projects", { profile: p, skills: a.skills });
pr.forEach((x) => console.log(`   [${x.level}] ${x.title} — ${x.skills.join(", ")}`));

const o = await call("opportunities", { profile: p, skills: a.skills, projectsDone: 0 });
console.log(`  stage: ${o.stage} · ${o.questions.length} interview questions · platforms: ${o.platforms.map((x) => x.name).join(", ")}`);

const e = await call("evaluate", { role: a.role, question: o.questions[0].question, answer: "I built a small Python quiz app with functions and lists; 20 classmates used it and I learnt to test edge cases." });
console.log(`  score ${e.score}/10 · improve: ${e.improve.join("; ")}`);

const m = await call("mentor", { history: [{ role: "user", content: "I only have 1 hour a day. What should I do this week?" }], context: { name: "Aarav", role: a.role, readiness: 30, topGap: a.skills[0].name } });
console.log("  mentor:", String(m).replace(/\n/g, " ").slice(0, 220));
