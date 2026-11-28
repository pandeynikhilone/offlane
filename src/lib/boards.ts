export interface Board {
  name: string;
  detail: string;
  href: string;
}

export function boardsFor(titles: string[]): Board[] {
  const query = titles.map((title) => title.trim()).filter(Boolean).slice(0, 4).join(" ");
  const encoded = encodeURIComponent(query || "frontend developer intern");
  return [
    {
      name: "LinkedIn",
      detail: "Internship and entry level, India, past week",
      href: `https://www.linkedin.com/jobs/search/?keywords=${encoded}&location=India&f_E=1%2C2&f_TPR=r604800`,
    },
    {
      name: "Naukri",
      detail: "Keyword search, 0 years",
      href: `https://www.naukri.com/frontend-developer-jobs?k=${encoded}&experience=0`,
    },
    {
      name: "Internshala",
      detail: "Frontend development internships",
      href: "https://internshala.com/internships/frontend-development-internship/",
    },
    {
      name: "Unstop",
      detail: "Internships and hiring challenges",
      href: "https://unstop.com/internships",
    },
    {
      name: "Wellfound",
      detail: "Startup software roles in India",
      href: "https://wellfound.com/role/l/software-engineer/india",
    },
    {
      name: "Cutshort",
      detail: "React roles at startups",
      href: "https://cutshort.io/jobs/react-developer-jobs-in-india",
    },
  ];
}
