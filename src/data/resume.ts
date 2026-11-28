export interface Evidence {
  skills: string[];
  text: string;
}

export interface Profile {
  name: string;
  headline: string;
  city: string;
  email: string;
  phone: string;
  site: string;
  github: string;
  skills: string[];
  titles: string[];
  internship: boolean;
  fullTime: boolean;
  remote: boolean;
  relocate: boolean;
}

export const DEFAULT_PROFILE: Profile = {
  name: "Nikhil Pandey",
  headline:
    "Frontend-focused full-stack developer. MCA at Amity Lucknow. Two internships in React, plus TruLoop (Next.js, Node, MongoDB).",
  city: "Lucknow",
  email: "pandeynikhilone@gmail.com",
  phone: "+91-9676455712",
  site: "https://pandeynikhilone.github.io",
  github: "https://github.com/pandeynikhilone",
  skills: [
    "react",
    "next.js",
    "typescript",
    "javascript",
    "redux",
    "tailwind",
    "node.js",
    "express",
    "mongodb",
    "mysql",
    "rest",
    "git",
    "html",
    "css",
    "material ui",
    "java",
    "python",
    "c++",
  ],
  titles: ["React intern", "Frontend developer", "SDE intern", "Full stack developer"],
  internship: true,
  fullTime: true,
  remote: true,
  relocate: true,
};

export const EVIDENCE: Evidence[] = [
  {
    skills: ["react", "redux", "javascript", "material ui"],
    text: "At We Analyz, implemented role-based access checks and ticket ownership validation so resolved tickets could not be changed without permission.",
  },
  {
    skills: ["react", "javascript"],
    text: "Built pagination and media preview for tickets and opportunities, covering images, PDFs, audio, and video.",
  },
  {
    skills: ["react", "typescript"],
    text: "At Techgueto, built Line, Bar, Area, and Pie charts in React and Google Charts from JSON config instead of hardcoded data.",
  },
  {
    skills: ["next.js", "react", "tailwind", "node.js", "express", "mongodb", "rest"],
    text: "Designed TruLoop, a Next.js and MongoDB product-review platform, with reusable cards, review sections, and schemas for users and submissions.",
  },
  {
    skills: ["html", "css", "javascript"],
    text: "Shipped a college techfest registration site and supported live operations for 8,000+ students.",
  },
];

export const EXPERIENCE = [
  {
    org: "We Analyz",
    role: "Jr. Software Developer Intern",
    when: "Feb 2026 – Apr 2026",
    detail: "React, Redux, Fluent UI, Material UI. Access checks, media preview, meetings, WhatsApp setup.",
  },
  {
    org: "Techgueto Pvt Ltd",
    role: "Frontend Developer Intern",
    when: "Dec 2025 – Jan 2026",
    detail: "TypeScript, React, Google Charts. JSON-driven charts and shared chart utilities.",
  },
  {
    org: "National Post Graduate College",
    role: "Volunteer",
    when: "Jan 2026 – May 2026",
    detail: "Registration platform used by 8,000+ students during the techfest.",
  },
];

export const EDUCATION = [
  {
    school: "Amity University Lucknow",
    program: "MCA, Amity Institute of Information Technology",
    when: "Aug 2026 – present",
  },
  {
    school: "National Post Graduate College",
    program: "BCA, University of Lucknow (affiliated)",
    when: "Sep 2023 – Jun 2026",
  },
];

export const RESUME_BRIEF = `Nikhil Pandey, Lucknow. MCA student at Amity University Lucknow (from Aug 2026). BCA, National Post Graduate College / University of Lucknow (Sep 2023–Jun 2026).
Email pandeynikhilone@gmail.com. Phone +91-9676455712. Site https://pandeynikhilone.github.io. GitHub https://github.com/pandeynikhilone.
Skills actually on the resume: JavaScript, TypeScript, Java, C++, Python, HTML, CSS, React, Next.js, Redux, Tailwind, Material UI, Bootstrap, SCSS, Node.js, Express, REST, MySQL, MongoDB, Git, GitHub.
We Analyz, Jr. Software Developer Intern, Feb 2026–Apr 2026: role-based access and ticket ownership checks; pagination and media preview (images, PDFs, audio, video); responsive React and Fluent UI (loading, calendar, meetings); Redux and Redux Thunk; WhatsApp account setup and Outlook meeting invites; docs for Power Automate and WhatsApp workflows on Zervise Bot Builder.
Techgueto, Frontend Developer Intern, Dec 2025–Jan 2026: dynamic Line, Bar, Area, Pie charts with React and Google Charts; JSON-driven data; reusable chart utilities; async loading with useEffect.
TruLoop, Jan 2026–May 2026: product review platform, Next.js App Router, Tailwind, Node, Express, MongoDB. Navigation, product cards, review sections, schemas for reviews, users, auth workflows. Built independently.
National Post Graduate College volunteer, Jan 2026–May 2026: HTML/CSS/JS registration site for a techfest, 8,000+ students.
GitHub: 400+ contributions claimed on the resume. Do not invent other employers, metrics, or skills.`;

export interface Lexeme {
  key: string;
  label: string;
  terms: string[];
}

export const LEXICON: Lexeme[] = [
  { key: "react", label: "React", terms: ["react", "react.js", "reactjs"] },
  { key: "next.js", label: "Next.js", terms: ["next.js", "nextjs", "next js"] },
  { key: "typescript", label: "TypeScript", terms: ["typescript"] },
  { key: "javascript", label: "JavaScript", terms: ["javascript"] },
  { key: "redux", label: "Redux", terms: ["redux"] },
  { key: "tailwind", label: "Tailwind", terms: ["tailwind"] },
  { key: "node.js", label: "Node.js", terms: ["node.js", "nodejs", "node"] },
  { key: "express", label: "Express", terms: ["express", "express.js"] },
  { key: "mongodb", label: "MongoDB", terms: ["mongodb", "mongo"] },
  { key: "mysql", label: "MySQL", terms: ["mysql"] },
  { key: "rest", label: "REST", terms: ["rest", "restful", "rest api"] },
  { key: "git", label: "Git", terms: ["git", "github"] },
  { key: "html", label: "HTML", terms: ["html"] },
  { key: "css", label: "CSS", terms: ["css", "scss"] },
  { key: "material ui", label: "Material UI", terms: ["material ui", "mui"] },
  { key: "java", label: "Java", terms: ["java"] },
  { key: "python", label: "Python", terms: ["python"] },
  { key: "c++", label: "C++", terms: ["c++", "cpp"] },
  { key: "data structures", label: "DSA", terms: ["data structures", "algorithms", "dsa", "leetcode"] },
];

export function skillLabel(key: string): string {
  return LEXICON.find((item) => item.key === key)?.label ?? key;
}

export function canonicalSkill(input: string): string {
  const raw = input.trim().toLowerCase();
  const hit = LEXICON.find(
    (item) => item.key === raw || item.label.toLowerCase() === raw || item.terms.some((term) => term === raw),
  );
  return hit?.key ?? raw;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function textHasTerm(text: string, term: string): boolean {
  const pattern = new RegExp(`(?:^|[^a-z0-9+])${escapeRegExp(term)}(?:[^a-z0-9+]|$)`, "i");
  return pattern.test(text);
}

export function skillsInText(text: string): string[] {
  const found: string[] = [];
  for (const item of LEXICON) {
    if (item.terms.some((term) => textHasTerm(text, term))) found.push(item.key);
  }
  return found;
}
