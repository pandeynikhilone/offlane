import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { Match } from "@/lib/score";
import { skillLabel } from "@/data/resume";

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

export function Button({
  variant = "primary",
  className,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "line" | "quiet" }) {
  return (
    <button
      type={type}
      className={cx(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium transition-colors disabled:opacity-50",
        variant === "primary" && "bg-amber text-ink",
        variant === "line" && "bg-surface text-fg shadow-card",
        variant === "quiet" && "bg-transparent px-2 text-muted",
        className,
      )}
      {...props}
    />
  );
}

export function Kicker({ children }: { children: ReactNode }) {
  return <p className="text-xs font-medium uppercase tracking-widest text-faint">{children}</p>;
}

export function ScoreMark({ match }: { match: Match }) {
  return (
    <div className="shrink-0 text-right">
      <p className="font-display text-3xl leading-none tabular-nums text-amber">{match.score}</p>
      <p className="mt-1 text-xs text-muted">{match.label}</p>
    </div>
  );
}

export function SkillLine({ keys, tone }: { keys: string[]; tone: "hit" | "miss" }) {
  if (keys.length === 0) return null;
  return (
    <p className={tone === "hit" ? "text-sm text-fg" : "text-sm text-faint"}>
      <span className="text-muted">{tone === "hit" ? "On your resume · " : "Not on your resume · "}</span>
      {keys.map(skillLabel).join(", ")}
    </p>
  );
}

export function modeLabel(mode: string): string {
  if (mode === "remote") return "Remote";
  if (mode === "hybrid") return "Hybrid";
  if (mode === "onsite") return "On-site";
  return mode;
}

export function kindLabel(kind: string): string {
  return kind === "internship" ? "Internship" : "Full-time";
}
