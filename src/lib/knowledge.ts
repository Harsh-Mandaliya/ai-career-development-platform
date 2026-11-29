import type { Importance, QuizQuestion, Resource } from "./types";

// Curated knowledge base. The AI is grounded on this: it may only link resources
// from here, so the roadmap never contains hallucinated URLs.

export interface SkillInfo {
  aliases: string[]; // lowercase keywords used to spot the skill in a resume
  resources: Resource[];
}

export const SKILLS: Record<string, SkillInfo> = {
  Python: {
    aliases: ["python", "flask", "django", "fastapi"],
    resources: [
      { title: "Python for Everybody (free)", url: "https://www.py4e.com" },
      { title: "Official Python Tutorial", url: "https://docs.python.org/3/tutorial/" },
    ],
  },
  "Data Structures & Algorithms": {
    aliases: ["dsa", "data structures", "algorithms", "leetcode", "codechef", "codeforces", "competitive programming"],
    resources: [
      { title: "NeetCode Roadmap", url: "https://neetcode.io/roadmap" },
      { title: "GeeksforGeeks DSA", url: "https://www.geeksforgeeks.org/dsa/" },
    ],
  },
  "CS Fundamentals": {
    aliases: ["oop", "operating system", "dbms", "computer networks", "java", "c++", "object oriented"],
    resources: [
      { title: "Harvard CS50x (free)", url: "https://cs50.harvard.edu/x/" },
      { title: "GeeksforGeeks OOP Concepts", url: "https://www.geeksforgeeks.org/object-oriented-programming-oops-concept-in-java/" },
    ],
  },
  SQL: {
    aliases: ["sql", "mysql", "postgres", "postgresql", "database", "dbms", "sqlite"],
    resources: [
      { title: "SQLBolt Interactive Lessons", url: "https://sqlbolt.com" },
      { title: "Mode SQL Tutorial", url: "https://mode.com/sql-tutorial/" },
    ],
  },
  "Git & GitHub": {
    aliases: ["git", "github", "version control"],
    resources: [
      { title: "Learn Git Branching", url: "https://learngitbranching.js.org" },
      { title: "GitHub Skills", url: "https://skills.github.com" },
    ],
  },
  "System Design": {
    aliases: ["system design", "scalability", "microservices", "load balancer"],
    resources: [{ title: "System Design Primer", url: "https://github.com/donnemartin/system-design-primer" }],
  },
  JavaScript: {
    aliases: ["javascript", "js", "typescript", "es6"],
    resources: [
      { title: "The Modern JavaScript Tutorial", url: "https://javascript.info" },
      { title: "MDN JavaScript Guide", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide" },
    ],
  },
  "HTML & CSS": {
    aliases: ["html", "css", "tailwind", "bootstrap", "responsive"],
    resources: [
      { title: "MDN Learn Web Development", url: "https://developer.mozilla.org/en-US/docs/Learn" },
      { title: "freeCodeCamp Responsive Web Design", url: "https://www.freecodecamp.org/learn" },
    ],
  },
  React: {
    aliases: ["react", "next.js", "nextjs", "redux"],
    resources: [{ title: "React Official Docs: Learn", url: "https://react.dev/learn" }],
  },
  "Node.js": {
    aliases: ["node", "node.js", "express", "nestjs"],
    resources: [{ title: "Node.js Learn", url: "https://nodejs.org/en/learn" }],
  },
  "REST APIs": {
    aliases: ["api", "rest", "postman", "http"],
    resources: [{ title: "MDN HTTP Overview", url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview" }],
  },
  Excel: {
    aliases: ["excel", "spreadsheet", "google sheets", "vlookup", "pivot"],
    resources: [{ title: "Microsoft Excel Training", url: "https://support.microsoft.com/en-us/excel" }],
  },
  "Mathematics for ML": {
    aliases: ["linear algebra", "calculus", "maths", "mathematics", "math", "matrices", "probability"],
    resources: [
      { title: "Khan Academy Linear Algebra", url: "https://www.khanacademy.org/math/linear-algebra" },
      { title: "3Blue1Brown: Essence of Linear Algebra", url: "https://www.3blue1brown.com/topics/linear-algebra" },
    ],
  },
  Statistics: {
    aliases: ["statistics", "probability", "hypothesis", "regression"],
    resources: [{ title: "Khan Academy Statistics & Probability", url: "https://www.khanacademy.org/math/statistics-probability" }],
  },
  Pandas: {
    aliases: ["pandas", "numpy", "data cleaning", "jupyter"],
    resources: [{ title: "Kaggle Learn: Pandas", url: "https://www.kaggle.com/learn/pandas" }],
  },
  "Data Visualization": {
    aliases: ["visualization", "matplotlib", "seaborn", "dashboard", "charts", "plotly"],
    resources: [{ title: "Kaggle Learn: Data Visualization", url: "https://www.kaggle.com/learn/data-visualization" }],
  },
  "Power BI": {
    aliases: ["power bi", "powerbi", "tableau", "looker"],
    resources: [{ title: "Microsoft Learn: Power BI", url: "https://learn.microsoft.com/en-us/training/powerplatform/power-bi" }],
  },
  "Machine Learning": {
    aliases: ["machine learning", "ml", "scikit", "sklearn", "classification", "model"],
    resources: [
      { title: "Kaggle Learn: Intro to ML", url: "https://www.kaggle.com/learn/intro-to-machine-learning" },
      { title: "Google ML Crash Course", url: "https://developers.google.com/machine-learning/crash-course" },
    ],
  },
  "Deep Learning": {
    aliases: ["deep learning", "tensorflow", "pytorch", "neural network", "cnn", "keras"],
    resources: [{ title: "fast.ai Practical Deep Learning", url: "https://course.fast.ai" }],
  },
  "Generative AI & LLMs": {
    aliases: ["llm", "genai", "generative ai", "prompt", "langchain", "openai", "gemini", "claude", "rag", "chatbot"],
    resources: [
      { title: "DeepLearning.AI Short Courses", url: "https://www.deeplearning.ai/short-courses/" },
      { title: "Anthropic Prompt Engineering Guide", url: "https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview" },
    ],
  },
  Figma: {
    aliases: ["figma", "prototype", "wireframe", "adobe xd"],
    resources: [{ title: "Figma Help & Tutorials", url: "https://help.figma.com" }],
  },
  "UX Research": {
    aliases: ["user research", "usability", "persona", "interview", "ux"],
    resources: [
      { title: "Nielsen Norman Group Articles", url: "https://www.nngroup.com/articles/" },
      { title: "Google UX Design Certificate", url: "https://www.coursera.org/professional-certificates/google-ux-design" },
    ],
  },
  "UI Design Principles": {
    aliases: ["ui", "typography", "color theory", "layout", "visual design"],
    resources: [{ title: "Laws of UX", url: "https://lawsofux.com" }],
  },
  "Design Systems": {
    aliases: ["design system", "component library", "material design"],
    resources: [{ title: "Material Design 3", url: "https://m3.material.io" }],
  },
  Linux: {
    aliases: ["linux", "bash", "shell", "ubuntu", "terminal"],
    resources: [{ title: "Linux Journey", url: "https://linuxjourney.com" }],
  },
  Networking: {
    aliases: ["networking", "tcp", "dns", "computer networks", "ccna"],
    resources: [{ title: "Cloudflare Learning Center", url: "https://www.cloudflare.com/learning/" }],
  },
  Docker: {
    aliases: ["docker", "container", "kubernetes", "k8s"],
    resources: [{ title: "Docker Get Started", url: "https://docs.docker.com/get-started/" }],
  },
  "Cloud (AWS)": {
    aliases: ["aws", "azure", "gcp", "cloud", "ec2", "s3"],
    resources: [{ title: "AWS Skill Builder (free tier)", url: "https://skillbuilder.aws" }],
  },
  "CI/CD": {
    aliases: ["ci/cd", "github actions", "jenkins", "pipeline", "devops"],
    resources: [{ title: "GitHub Actions Docs", url: "https://docs.github.com/en/actions" }],
  },
  "Security Fundamentals": {
    aliases: ["security", "owasp", "ethical hacking", "ctf", "tryhackme", "penetration"],
    resources: [
      { title: "TryHackMe Learning Paths", url: "https://tryhackme.com" },
      { title: "OWASP Top 10", url: "https://owasp.org/www-project-top-ten/" },
    ],
  },
};

export interface RoleInfo {
  description: string;
  interests: string[]; // interest keywords used for offline career matching
  skills: { name: string; importance: Importance; target: number }[];
  projects: string[];
  order?: string[]; // optional role-specific learning order (prerequisites first)
}

export const ROLES: Record<string, RoleInfo> = {
  "Software Development Engineer": {
    description: "Builds and ships software at product companies. Placement interviews focus on DSA and CS fundamentals.",
    interests: ["coding", "problem solving", "dsa", "competitive programming", "software", "apps", "algorithms"],
    skills: [
      { name: "Data Structures & Algorithms", importance: 3, target: 80 },
      { name: "CS Fundamentals", importance: 3, target: 75 },
      { name: "Python", importance: 2, target: 70 },
      { name: "SQL", importance: 2, target: 65 },
      { name: "Git & GitHub", importance: 2, target: 70 },
      { name: "System Design", importance: 2, target: 55 },
      { name: "JavaScript", importance: 1, target: 55 },
    ],
    projects: ["URL shortener with analytics", "Placement-prep DSA tracker", "Real-time chat app"],
  },
  "Full Stack Developer": {
    description: "Builds complete web apps, from UI to APIs and databases.",
    interests: ["web", "websites", "apps", "building", "startups", "frontend", "backend", "design"],
    skills: [
      { name: "HTML & CSS", importance: 3, target: 80 },
      { name: "JavaScript", importance: 3, target: 80 },
      { name: "React", importance: 3, target: 75 },
      { name: "Node.js", importance: 3, target: 70 },
      { name: "REST APIs", importance: 2, target: 70 },
      { name: "SQL", importance: 2, target: 65 },
      { name: "Git & GitHub", importance: 2, target: 70 },
      { name: "Docker", importance: 1, target: 50 },
    ],
    order: ["HTML & CSS", "JavaScript", "React", "Node.js", "REST APIs", "SQL", "Git & GitHub", "Docker"],
    projects: ["College canteen pre-order app", "Hostel complaint portal with auth", "Personal portfolio with blog CMS"],
  },
  "Data Analyst": {
    description: "Turns business data into insights and dashboards. High demand across Indian startups and MNCs.",
    interests: ["data", "numbers", "excel", "business", "patterns", "insights", "stats", "cricket"],
    skills: [
      { name: "SQL", importance: 3, target: 80 },
      { name: "Excel", importance: 3, target: 80 },
      { name: "Statistics", importance: 3, target: 70 },
      { name: "Data Visualization", importance: 3, target: 75 },
      { name: "Python", importance: 2, target: 65 },
      { name: "Pandas", importance: 2, target: 65 },
      { name: "Power BI", importance: 2, target: 65 },
    ],
    projects: ["IPL match analytics dashboard", "Zomato/Swiggy restaurant trends analysis", "Indian startup funding EDA"],
  },
  "AI/ML Engineer": {
    description: "Designs, trains and deploys machine-learning models that power intelligent products.",
    interests: ["artificial intelligence", "ai", "machine learning", "ml", "problem solving", "math", "robots", "deep learning"],
    skills: [
      { name: "Python", importance: 3, target: 80 },
      { name: "Mathematics for ML", importance: 3, target: 70 },
      { name: "Statistics", importance: 2, target: 65 },
      { name: "Machine Learning", importance: 3, target: 75 },
      { name: "Pandas", importance: 2, target: 65 },
      { name: "Deep Learning", importance: 2, target: 60 },
      { name: "Git & GitHub", importance: 1, target: 60 },
    ],
    projects: ["Crop yield prediction for Indian states", "Hindi/English fake news classifier", "Handwritten Devanagari digit recogniser"],
  },
  "Data Scientist": {
    description: "Finds answers in data with statistics and ML, then tells the story to decision makers.",
    interests: ["artificial intelligence", "ai", "data", "statistics", "problem solving", "math", "research", "patterns"],
    skills: [
      { name: "Python", importance: 3, target: 80 },
      { name: "Statistics", importance: 3, target: 75 },
      { name: "Pandas", importance: 3, target: 75 },
      { name: "Machine Learning", importance: 3, target: 70 },
      { name: "SQL", importance: 2, target: 70 },
      { name: "Data Visualization", importance: 2, target: 65 },
      { name: "Mathematics for ML", importance: 1, target: 55 },
    ],
    projects: ["House price predictor for Indian metros", "Customer churn analysis for a telecom dataset", "Air quality (AQI) trends across Indian cities"],
  },
  "AI Engineer (GenAI)": {
    description: "Builds products on top of large language models: chatbots, RAG, AI agents.",
    interests: ["genai", "llm", "chatbot", "chatgpt", "generative", "agents", "prompt"],
    skills: [
      { name: "Python", importance: 3, target: 80 },
      { name: "Generative AI & LLMs", importance: 3, target: 75 },
      { name: "REST APIs", importance: 2, target: 70 },
      { name: "Machine Learning", importance: 2, target: 60 },
      { name: "JavaScript", importance: 1, target: 55 },
      { name: "Git & GitHub", importance: 2, target: 65 },
    ],
    projects: ["RAG chatbot over your college syllabus", "AI resume reviewer", "Multilingual voice assistant for farmers"],
  },
  "UI/UX Designer": {
    description: "Designs how digital products look, feel and work for users.",
    interests: ["design", "art", "drawing", "user", "creative", "ui", "ux", "psychology"],
    skills: [
      { name: "Figma", importance: 3, target: 85 },
      { name: "UX Research", importance: 3, target: 75 },
      { name: "UI Design Principles", importance: 3, target: 80 },
      { name: "Design Systems", importance: 2, target: 60 },
      { name: "HTML & CSS", importance: 1, target: 50 },
    ],
    projects: ["Redesign of IRCTC booking flow (case study)", "UPI payments app for senior citizens", "College event app design system"],
  },
  "Cloud / DevOps Engineer": {
    description: "Deploys, automates and scales infrastructure and pipelines.",
    interests: ["cloud", "servers", "automation", "linux", "infrastructure", "devops"],
    skills: [
      { name: "Linux", importance: 3, target: 80 },
      { name: "Docker", importance: 3, target: 75 },
      { name: "Cloud (AWS)", importance: 3, target: 75 },
      { name: "CI/CD", importance: 2, target: 70 },
      { name: "Networking", importance: 2, target: 65 },
      { name: "Git & GitHub", importance: 2, target: 70 },
      { name: "Python", importance: 1, target: 55 },
    ],
    projects: ["Dockerised app with GitHub Actions deploy to AWS", "Uptime monitor with alerts", "Infrastructure-as-code for a 3-tier app"],
  },
  "Cybersecurity Analyst": {
    description: "Protects systems and data; monitors, detects and responds to threats.",
    interests: ["security", "hacking", "networks", "privacy", "puzzles", "ctf"],
    skills: [
      { name: "Networking", importance: 3, target: 80 },
      { name: "Linux", importance: 3, target: 75 },
      { name: "Security Fundamentals", importance: 3, target: 75 },
      { name: "Python", importance: 2, target: 55 },
      { name: "Cloud (AWS)", importance: 1, target: 50 },
    ],
    projects: ["Phishing URL detector", "Home-lab SIEM with log alerts", "OWASP Top 10 audit of a sample app"],
  },
};

export const ROLE_NAMES = Object.keys(ROLES);

/** Where to find opportunities. The AI picks from this list, so links are always real. */
export const PLATFORMS: { name: string; url: string; tags: string[] }[] = [
  { name: "Internshala", url: "https://internshala.com", tags: ["all", "internship"] },
  { name: "LinkedIn Jobs", url: "https://www.linkedin.com/jobs/", tags: ["all", "job", "internship"] },
  { name: "Unstop", url: "https://unstop.com", tags: ["all", "hackathon", "internship"] },
  { name: "Wellfound (startups)", url: "https://wellfound.com", tags: ["all", "job", "startup"] },
  { name: "Naukri", url: "https://www.naukri.com", tags: ["all", "job"] },
  { name: "Devfolio hackathons", url: "https://devfolio.co/hackathons", tags: ["dev", "hackathon"] },
  { name: "Kaggle Competitions", url: "https://www.kaggle.com/competitions", tags: ["data", "competition"] },
  { name: "Google Summer of Code", url: "https://summerofcode.withgoogle.com", tags: ["dev", "open-source"] },
  { name: "Behance", url: "https://www.behance.net", tags: ["design", "portfolio"] },
  { name: "TryHackMe", url: "https://tryhackme.com", tags: ["security", "practice"] },
];

export function platformsFor(role: string) {
  const r = role.toLowerCase();
  const tag = /data|ml|ai/.test(r) ? "data" : /design|ux|ui/.test(r) ? "design" : /security|cyber/.test(r) ? "security" : "dev";
  return PLATFORMS.filter((p) => p.tags.includes("all") || p.tags.includes(tag));
}

export function findRole(name: string): string | undefined {
  const n = name.trim().toLowerCase();
  return ROLE_NAMES.find((r) => r.toLowerCase() === n);
}

export function resourcesFor(skill: string): Resource[] {
  return SKILLS[skill]?.resources ?? [];
}

// Offline question bank, used when no AI key is configured.
type BankQ = Omit<QuizQuestion, "id" | "skill">;
export const QUIZ_BANK: Record<string, BankQ[]> = {
  Python: [
    { question: "What does `len([1, [2, 3], 4])` return?", options: ["3", "4", "2", "Error"], answer: 0, explanation: "The list has 3 top-level elements; the nested list counts as one." },
    { question: "Which creates a dictionary comprehension?", options: ["{x: x*x for x in range(3)}", "[x: x*x for x in range(3)]", "(x: x*x for x in range(3))", "dict[x*x for x in range(3)]"], answer: 0, explanation: "Curly braces with key: value form a dict comprehension." },
  ],
  "Data Structures & Algorithms": [
    { question: "Time complexity of binary search on a sorted array?", options: ["O(log n)", "O(n)", "O(n log n)", "O(1)"], answer: 0, explanation: "Each step halves the search space." },
    { question: "Which data structure is best for checking balanced parentheses?", options: ["Stack", "Queue", "Heap", "Graph"], answer: 0, explanation: "Push opening brackets, pop on closing ones." },
  ],
  "CS Fundamentals": [
    { question: "Which OOP concept lets a subclass provide its own version of a parent method?", options: ["Method overriding", "Encapsulation", "Abstraction", "Method overloading"], answer: 0, explanation: "Overriding replaces the inherited implementation at runtime." },
    { question: "A deadlock requires which of these conditions?", options: ["Circular wait", "Preemption", "Infinite memory", "Single process"], answer: 0, explanation: "Circular wait (with mutual exclusion, hold-and-wait, no preemption) causes deadlock." },
  ],
  SQL: [
    { question: "Which clause filters rows after GROUP BY?", options: ["HAVING", "WHERE", "ORDER BY", "LIMIT"], answer: 0, explanation: "WHERE filters before grouping; HAVING filters groups." },
    { question: "Which JOIN returns all rows from the left table even with no match?", options: ["LEFT JOIN", "INNER JOIN", "CROSS JOIN", "SELF JOIN"], answer: 0, explanation: "LEFT JOIN keeps every left row and fills missing right columns with NULL." },
  ],
  "Git & GitHub": [
    { question: "Which command creates a new branch and switches to it?", options: ["git checkout -b feature", "git branch -d feature", "git merge feature", "git push feature"], answer: 0, explanation: "`checkout -b` (or `switch -c`) creates and switches." },
  ],
  "System Design": [
    { question: "What does a load balancer mainly do?", options: ["Distribute traffic across servers", "Store user sessions permanently", "Compile code", "Encrypt the database"], answer: 0, explanation: "It spreads requests so no single server is overloaded." },
  ],
  JavaScript: [
    { question: "What does `typeof null` return?", options: ['"object"', '"null"', '"undefined"', '"number"'], answer: 0, explanation: "A long-standing JavaScript quirk: typeof null is 'object'." },
    { question: "Which keyword declares a block-scoped variable that can be reassigned?", options: ["let", "const", "var", "static"], answer: 0, explanation: "let is block-scoped and reassignable; const cannot be reassigned." },
  ],
  "HTML & CSS": [
    { question: "Which CSS property makes a flex container wrap its items?", options: ["flex-wrap", "flex-grow", "align-items", "justify-content"], answer: 0, explanation: "flex-wrap: wrap lets items flow onto new lines." },
  ],
  React: [
    { question: "Which hook runs side effects after render?", options: ["useEffect", "useMemo", "useRef", "useId"], answer: 0, explanation: "useEffect runs after the component renders." },
    { question: "Why should list items have a `key` prop?", options: ["To help React track items between renders", "To style them", "To make them clickable", "It is required by HTML"], answer: 0, explanation: "Keys let React match items efficiently when the list changes." },
  ],
  "Node.js": [
    { question: "What makes Node.js handle many connections efficiently?", options: ["Non-blocking, event-driven I/O", "One thread per request", "It compiles to C", "Built-in database"], answer: 0, explanation: "The event loop handles I/O without blocking." },
  ],
  "REST APIs": [
    { question: "Which HTTP status code means 'resource created'?", options: ["201", "200", "204", "404"], answer: 0, explanation: "201 Created is returned after a successful POST that creates a resource." },
  ],
  Excel: [
    { question: "Which feature best summarises sales by region in seconds?", options: ["Pivot Table", "Conditional Formatting", "Freeze Panes", "Text to Columns"], answer: 0, explanation: "Pivot tables aggregate data by any field quickly." },
    { question: "XLOOKUP / VLOOKUP is used to…", options: ["Find a value in a table and return a matching value", "Sort data", "Create charts", "Remove duplicates"], answer: 0, explanation: "Lookup functions fetch related values from another range." },
  ],
  "Mathematics for ML": [
    { question: "What is the result of multiplying a 2×3 matrix by a 3×4 matrix?", options: ["A 2×4 matrix", "A 3×3 matrix", "A 4×2 matrix", "It is undefined"], answer: 0, explanation: "Inner dimensions (3) must match; the result takes the outer dimensions 2×4." },
    { question: "In gradient descent, the gradient tells you…", options: ["The direction of steepest increase of the loss", "The final accuracy", "The number of epochs", "The learning rate"], answer: 0, explanation: "We step in the opposite direction of the gradient to reduce loss." },
  ],
  Statistics: [
    { question: "Which measure is least affected by outliers?", options: ["Median", "Mean", "Range", "Standard deviation"], answer: 0, explanation: "The median depends on order, not on extreme values." },
    { question: "A p-value of 0.03 at a 5% significance level means…", options: ["Reject the null hypothesis", "Accept the null hypothesis as true", "The effect is 3%", "The test is invalid"], answer: 0, explanation: "p < 0.05, so the result is statistically significant." },
  ],
  Pandas: [
    { question: "Which method removes rows with missing values?", options: ["df.dropna()", "df.fillna()", "df.isna()", "df.drop_duplicates()"], answer: 0, explanation: "dropna drops rows (or columns) that contain NaN." },
  ],
  "Data Visualization": [
    { question: "Best chart to show a trend over 12 months?", options: ["Line chart", "Pie chart", "Scatter plot", "Treemap"], answer: 0, explanation: "Line charts show change over continuous time." },
  ],
  "Power BI": [
    { question: "In Power BI, DAX is used to…", options: ["Create calculated measures and columns", "Design page themes", "Publish to the web", "Import CSV files"], answer: 0, explanation: "DAX formulas define measures like Total Sales or YoY growth." },
  ],
  "Machine Learning": [
    { question: "A model scores 99% on training data but 60% on test data. This is…", options: ["Overfitting", "Underfitting", "Data leakage fix", "Regularisation"], answer: 0, explanation: "It memorised training data and does not generalise." },
    { question: "Which is a classification algorithm?", options: ["Logistic Regression", "Linear Regression", "K-Means", "PCA"], answer: 0, explanation: "Logistic regression predicts class probabilities." },
  ],
  "Deep Learning": [
    { question: "Which layer type is most common for image recognition?", options: ["Convolutional", "Recurrent", "Embedding", "Dropout only"], answer: 0, explanation: "CNNs learn spatial features from images." },
  ],
  "Generative AI & LLMs": [
    { question: "What does RAG (Retrieval-Augmented Generation) add to an LLM?", options: ["Relevant documents fetched at query time", "More GPU memory", "A larger vocabulary", "Faster training"], answer: 0, explanation: "RAG grounds answers in retrieved, up-to-date context." },
    { question: "A 'token' in an LLM is roughly…", options: ["A chunk of text, often part of a word", "A login credential", "One full sentence", "A single pixel"], answer: 0, explanation: "Models read and write text as tokens (sub-word pieces)." },
  ],
  Figma: [
    { question: "In Figma, what lets one button design update everywhere it is used?", options: ["Components", "Frames", "Groups", "Plugins"], answer: 0, explanation: "Edit the main component and every instance updates." },
  ],
  "UX Research": [
    { question: "About how many users does a basic usability test need to find most issues?", options: ["5", "50", "500", "1"], answer: 0, explanation: "Nielsen's research shows ~5 users surface most usability problems." },
  ],
  "UI Design Principles": [
    { question: "Fitts's Law says a target is faster to click when it is…", options: ["Larger and closer", "Smaller and brighter", "Further away", "Animated"], answer: 0, explanation: "Time to reach a target depends on its size and distance." },
  ],
  "Design Systems": [
    { question: "Design tokens store…", options: ["Reusable values like colours and spacing", "User passwords", "Analytics events", "Image files"], answer: 0, explanation: "Tokens keep visual decisions consistent across platforms." },
  ],
  Linux: [
    { question: "Which command shows running processes?", options: ["ps aux", "ls -la", "chmod +x", "cat /etc/hosts"], answer: 0, explanation: "ps aux lists all running processes." },
    { question: "`chmod 755 file` gives the owner…", options: ["Read, write and execute", "Read only", "Write only", "No permissions"], answer: 0, explanation: "7 = 4 (read) + 2 (write) + 1 (execute)." },
  ],
  Networking: [
    { question: "DNS converts…", options: ["Domain names to IP addresses", "HTTP to HTTPS", "IPv4 to IPv6", "Files to packets"], answer: 0, explanation: "DNS resolves names like google.com to IPs." },
    { question: "Which protocol guarantees ordered, reliable delivery?", options: ["TCP", "UDP", "ICMP", "ARP"], answer: 0, explanation: "TCP uses acknowledgements and sequencing." },
  ],
  Docker: [
    { question: "A Docker image is…", options: ["A read-only template used to create containers", "A running process", "A virtual machine", "A cloud server"], answer: 0, explanation: "Containers are running instances of images." },
  ],
  "Cloud (AWS)": [
    { question: "Which AWS service stores files as objects?", options: ["S3", "EC2", "Lambda", "RDS"], answer: 0, explanation: "S3 is object storage; EC2 is compute." },
  ],
  "CI/CD": [
    { question: "Continuous Integration mainly means…", options: ["Automatically building and testing every change", "Deploying once a month", "Writing docs", "Manual QA only"], answer: 0, explanation: "CI catches breakages early by testing each commit." },
  ],
  "Security Fundamentals": [
    { question: "Which attack injects malicious SQL through an input field?", options: ["SQL injection", "Phishing", "DDoS", "Brute force"], answer: 0, explanation: "Use parameterised queries to prevent it." },
    { question: "The 'A' in the CIA triad stands for…", options: ["Availability", "Authentication", "Authorization", "Auditing"], answer: 0, explanation: "Confidentiality, Integrity, Availability." },
  ],
};

/** Prerequisite-friendly learning order: foundations first. Roadmaps follow this order. */
export const LEARNING_ORDER = [
  "HTML & CSS", "Python", "Mathematics for ML", "Statistics", "Excel", "SQL", "JavaScript", "Linux", "Networking",
  "CS Fundamentals", "Data Structures & Algorithms", "Pandas", "Data Visualization", "Power BI", "React", "Node.js",
  "REST APIs", "Machine Learning", "Deep Learning", "Generative AI & LLMs", "Docker", "Cloud (AWS)", "CI/CD",
  "System Design", "UI Design Principles", "Figma", "UX Research", "Design Systems", "Security Fundamentals", "Git & GitHub",
];

export const learningRank = (skill: string, role?: string) => {
  const custom = role ? ROLES[role]?.order : undefined;
  const ci = custom ? custom.indexOf(skill) : -1;
  if (ci >= 0) return ci;
  const i = LEARNING_ORDER.indexOf(skill);
  return i < 0 ? LEARNING_ORDER.length : i;
};
