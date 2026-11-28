import { EVIDENCE, skillLabel, skillsInText, type Profile } from "@/data/resume";
import type { Kind, Mode, TargetRole } from "@/data/roles";

export interface Match {
  score: number;
  label: "Strong" | "Good" | "Partial" | "Stretch";
  hits: string[];
  missing: string[];
  niceHits: string[];
}

export interface ScoredRole {
  id: string;
  company: string;
  title: string;
  kind: Kind;
  mode: Mode;
  location: string;
  lane: TargetRole["lane"] | "custom";
  why: string;
  url: string;
  match: Match;
}

function clamp(value: number): number {
  return Math.max(8, Math.min(97, Math.round(value)));
}

function labelFor(score: number): Match["label"] {
  if (score >= 82) return "Strong";
  if (score >= 68) return "Good";
  if (score >= 52) return "Partial";
  return "Stretch";
}

function preferenceAdjust(score: number, profile: Profile, kind: Kind, mode: Mode, location: string): number {
  let next = score;
  if (kind === "internship" && !profile.internship) next -= 12;
  if (kind === "full-time" && !profile.fullTime) next -= 12;
  if (mode === "remote" && !profile.remote) next -= 8;
  const local = location.toLowerCase().includes("lucknow");
  if (mode === "onsite" && !profile.relocate && !local) next -= 14;
  return next;
}

function pack(score: number, hits: string[], missing: string[], niceHits: string[]): Match {
  const value = clamp(score);
  return { score: value, label: labelFor(value), hits, missing, niceHits };
}

export function scoreTarget(role: TargetRole, profile: Profile): Match {
  const have = new Set(profile.skills);
  const hits = role.must.filter((skill) => have.has(skill));
  const missing = role.must.filter((skill) => !have.has(skill));
  const niceHits = role.nice.filter((skill) => have.has(skill));
  const mustRatio = role.must.length ? hits.length / role.must.length : 0.5;
  const niceRatio = role.nice.length ? niceHits.length / role.nice.length : 0;
  const raw = 38 + mustRatio * 46 + niceRatio * 16;
  return pack(preferenceAdjust(raw, profile, role.kind, role.mode, role.location), hits, missing, niceHits);
}

export function scoreCustom(
  input: { title: string; blurb: string; kind: Kind; mode: Mode; location: string },
  profile: Profile,
): Match {
  const mentioned = skillsInText(`${input.title}\n${input.blurb}`);
  const have = new Set(profile.skills);
  if (mentioned.length === 0) {
    return pack(preferenceAdjust(48, profile, input.kind, input.mode, input.location), [], [], []);
  }
  const hits = mentioned.filter((skill) => have.has(skill));
  const missing = mentioned.filter((skill) => !have.has(skill));
  const raw = 32 + (hits.length / mentioned.length) * 62;
  return pack(preferenceAdjust(raw, profile, input.kind, input.mode, input.location), hits, missing, []);
}

export function scoreJobText(text: string, profile: Profile): Match {
  const mentioned = skillsInText(text);
  const have = new Set(profile.skills);
  if (mentioned.length === 0) {
    return pack(40, [], [], []);
  }
  const hits = mentioned.filter((skill) => have.has(skill));
  const missing = mentioned.filter((skill) => !have.has(skill));
  return pack(30 + (hits.length / mentioned.length) * 65, hits, missing, []);
}

export function proofFor(hits: string[]): string[] {
  const ranked = EVIDENCE.map((item) => ({
    text: item.text,
    overlap: item.skills.filter((skill) => hits.includes(skill)).length,
  }))
    .filter((item) => item.overlap > 0)
    .sort((a, b) => b.overlap - a.overlap);
  const lines = ranked.slice(0, 2).map((item) => item.text);
  if (lines.length > 0) return lines;
  return EVIDENCE.slice(0, 2).map((item) => item.text);
}

export function localNote(opts: {
  kind: "cover" | "note";
  company: string;
  role: string;
  hits: string[];
  profile: Profile;
}): string {
  const company = opts.company.trim() || "your team";
  const role = opts.role.trim() || "this role";
  const skills = (opts.hits.length ? opts.hits : opts.profile.skills.slice(0, 4))
    .slice(0, 5)
    .map(skillLabel)
    .join(", ");
  const proofs = proofFor(opts.hits.length ? opts.hits : ["react", "javascript"]);
  if (opts.kind === "note") {
    return [
      `Hi ${company} — I'm ${opts.profile.name}, an MCA student in ${opts.profile.city} building frontend-heavy products (React, Next.js, Node).`,
      `The ${role} lines up with ${skills}. Recent proof: ${proofs[0]}`,
      `Portfolio ${opts.profile.site} and GitHub ${opts.profile.github}. Happy to share TruLoop if useful.`,
    ].join(" ");
  }
  return [
    `Hello ${company},`,
    "",
    `I'm ${opts.profile.name}, a frontend-focused full-stack developer and MCA student at Amity University Lucknow. I'm applying for ${role}.`,
    "",
    `The overlap with my work is ${skills}. ${proofs[0]} ${proofs[1] ?? ""}`.trim(),
    "",
    `I can share TruLoop (Next.js, Express, MongoDB), my GitHub (${opts.profile.github}), and the portfolio at ${opts.profile.site}.`,
    "",
    `Thank you,`,
    opts.profile.name,
    `${opts.profile.phone} · ${opts.profile.email} · ${opts.profile.city}`,
  ].join("\n");
}

export function labels(keys: string[]): string {
  return keys.map(skillLabel).join(", ");
}
