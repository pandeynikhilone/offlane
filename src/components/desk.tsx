import { useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowUpRight, Check as CheckIcon, Plus, Trash2 } from "lucide-react";
import { EDUCATION, EXPERIENCE, skillLabel } from "@/data/resume";
import type { Kind, Mode } from "@/data/roles";
import { boardsFor } from "@/lib/boards";
import { draftNote } from "@/lib/draft.functions";
import { labels, localNote, scoreJobText, type ScoredRole } from "@/lib/score";
import { dayKey, useOfflane, type Stage } from "@/lib/store";
import { useScoredRoles } from "@/lib/use-roles";
import { Button, cx, kindLabel, Kicker, modeLabel, ScoreMark, SkillLine } from "@/components/bits";

const STAGES: { id: Stage; label: string }[] = [
  { id: "saved", label: "Saved" },
  { id: "applied", label: "Applied" },
  { id: "interview", label: "Interview" },
  { id: "offer", label: "Offer" },
  { id: "passed", label: "Passed" },
];

const SAMPLE_JD = `Frontend Engineer Intern — Bengaluru, hybrid.
Build responsive interfaces in React and Next.js with TypeScript and Tailwind. Integrate REST APIs, manage client state with Redux, and ship accessible UI with HTML and CSS. Familiarity with Node.js, Express, and MongoDB is useful. Git is required.`;

export interface TailorSeed {
  company: string;
  role: string;
  jd: string;
}

export function TodayView({
  onRoles,
  onTailor,
}: {
  onRoles: () => void;
  onTailor: (seed: TailorSeed) => void;
}) {
  const roles = useScoredRoles();
  const tracked = useOfflane((state) => state.tracked);
  const checks = useOfflane((state) => state.checks);
  const toggleCheck = useOfflane((state) => state.toggleCheck);
  const profile = useOfflane((state) => state.profile);
  const today = dayKey();
  const done = checks.day === today ? checks : { day: today, scan: false, apply: false, outreach: false };
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const appliedWeek = tracked.filter((item) => item.appliedAt && Date.parse(item.appliedAt) >= weekAgo).length;
  const strong = roles.filter((role) => role.match.score >= 82).length;
  const busy = new Set(
    tracked.filter((item) => item.stage === "applied" || item.stage === "interview" || item.stage === "offer").map((item) => item.roleId),
  );
  const queue = roles.filter((role) => !busy.has(role.id)).slice(0, 3);
  const boards = boardsFor(profile.titles);

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <Kicker>Today</Kicker>
        <h1 className="font-display text-4xl leading-tight text-fg">Three moves, then stop.</h1>
        <p className="max-w-xl text-muted">
          Offlane ranks internships and early roles against your resume, opens the real search, and keeps the pipeline on this device.
        </p>
      </header>

      <div className="grid grid-cols-3 gap-2">
        <Stat value={strong} label="Strong fits" />
        <Stat value={tracked.length} label="In pipeline" />
        <Stat value={appliedWeek} label="Applied, 7d" />
      </div>

      <section className="flex flex-col gap-2">
        <Kicker>Checklist</Kicker>
        <Check on={done.scan} onClick={() => toggleCheck("scan")} title="Scan the boards" detail="Open one search below, or work the role list." />
        <Check on={done.apply} onClick={() => toggleCheck("apply")} title="Send two applications" detail="Save them into the pipeline as you go." />
        <Check on={done.outreach} onClick={() => toggleCheck("outreach")} title="Send one note" detail="Tailor writes it from your resume. You send it." />
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-end justify-between gap-3">
          <Kicker>Search with your titles</Kicker>
          <button type="button" className="min-h-11 text-sm text-amber" onClick={onRoles}>
            See ranked roles
          </button>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {boards.map((board) => (
            <a
              key={board.name}
              href={board.href}
              target="_blank"
              rel="noreferrer"
              className="flex min-h-11 w-44 shrink-0 flex-col justify-between rounded-2xl bg-surface p-3 shadow-card"
            >
              <span className="flex items-center justify-between font-medium text-fg">
                {board.name}
                <ArrowUpRight className="size-4 text-amber" aria-hidden="true" />
              </span>
              <span className="text-xs text-muted">{board.detail}</span>
            </a>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <Kicker>Work these next</Kicker>
        {queue.map((role) => (
          <RoleCard key={role.id} role={role} compact onTailor={onTailor} />
        ))}
      </section>
    </div>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="rounded-2xl bg-surface px-3 py-3 shadow-card">
      <p className="font-display text-3xl leading-none tabular-nums text-amber">{value}</p>
      <p className="mt-2 text-xs text-muted">{label}</p>
    </div>
  );
}

function Check({ on, onClick, title, detail }: { on: boolean; onClick: () => void; title: string; detail: string }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className="flex min-h-11 items-start gap-3 rounded-2xl bg-surface p-3 text-left shadow-card"
    >
      <span
        className={cx(
          "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full",
          on ? "bg-amber text-ink" : "bg-surface-2 text-transparent shadow-card",
        )}
        aria-hidden="true"
      >
        <CheckIcon className="size-3" strokeWidth={3} />
      </span>
      <span>
        <span className={cx("block font-medium", on ? "text-muted line-through" : "text-fg")}>{title}</span>
        <span className="block text-sm text-muted">{detail}</span>
      </span>
    </button>
  );
}

export function RolesView({ onTailor }: { onTailor: (seed: TailorSeed) => void }) {
  const roles = useScoredRoles();
  const tracked = useOfflane((state) => state.tracked);
  const [query, setQuery] = useState("");
  const [lane, setLane] = useState<"all" | "product" | "campus" | "services" | "custom" | "saved">("all");
  const [adding, setAdding] = useState(false);
  const saved = new Set(tracked.map((item) => item.roleId));
  const filtered = roles.filter((role) => {
    const hay = `${role.company} ${role.title} ${role.location}`.toLowerCase();
    if (query && !hay.includes(query.trim().toLowerCase())) return false;
    if (lane === "saved") return saved.has(role.id);
    if (lane === "all") return true;
    return role.lane === lane;
  });

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-2">
        <Kicker>Roles</Kicker>
        <h1 className="font-display text-4xl leading-tight">Matched targets, not a live scrape.</h1>
        <p className="text-muted">
          Each card is a company worth opening. The score uses your resume skills. The link goes to their careers site — confirm the role is actually open before you apply.
        </p>
      </header>

      <label className="flex flex-col gap-1 text-sm text-muted">
        Search companies
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Razorpay, intern, remote" />
      </label>

      <div className="flex flex-wrap gap-2">
        {(
          [
            ["all", "All"],
            ["product", "Product"],
            ["campus", "Campus"],
            ["services", "Services"],
            ["custom", "Added"],
            ["saved", "Saved"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={lane === id}
            onClick={() => setLane(id)}
            className={cx(
              "min-h-11 rounded-full px-4 text-sm",
              lane === id ? "bg-amber font-medium text-ink" : "bg-surface text-muted shadow-card",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <Button variant="line" onClick={() => setAdding((value) => !value)}>
        <Plus className="size-4" aria-hidden="true" />
        {adding ? "Close form" : "Add a role you found"}
      </Button>
      {adding ? <AddRoleForm onDone={() => setAdding(false)} /> : null}

      <p className="text-sm text-faint">{filtered.length} shown</p>
      <div className="flex flex-col gap-3">
        {filtered.map((role) => (
          <RoleCard key={role.id} role={role} onTailor={onTailor} />
        ))}
        {filtered.length === 0 ? <p className="text-muted">Nothing in this filter. Add a role or clear the search.</p> : null}
      </div>
    </div>
  );
}

function AddRoleForm({ onDone }: { onDone: () => void }) {
  const addCustom = useOfflane((state) => state.addCustom);
  const [company, setCompany] = useState("");
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<Kind>("internship");
  const [mode, setMode] = useState<Mode>("remote");
  const [location, setLocation] = useState("India");
  const [url, setUrl] = useState("");
  const [blurb, setBlurb] = useState("");
  const [error, setError] = useState("");

  return (
    <form
      className="flex flex-col gap-3 rounded-2xl bg-surface p-4 shadow-card"
      onSubmit={(event) => {
        event.preventDefault();
        if (!company.trim() || !title.trim()) {
          setError("Company and role title are required.");
          return;
        }
        addCustom({
          company: company.trim(),
          title: title.trim(),
          kind,
          mode,
          location: location.trim() || "India",
          url: url.trim(),
          blurb: blurb.trim(),
        });
        onDone();
      }}
    >
      <label className="flex flex-col gap-1 text-sm text-muted">
        Company
        <input value={company} onChange={(event) => setCompany(event.target.value)} />
      </label>
      <label className="flex flex-col gap-1 text-sm text-muted">
        Role title
        <input value={title} onChange={(event) => setTitle(event.target.value)} />
      </label>
      <div className="grid grid-cols-2 gap-2">
        <label className="flex flex-col gap-1 text-sm text-muted">
          Type
          <select value={kind} onChange={(event) => setKind(event.target.value as Kind)}>
            <option value="internship">Internship</option>
            <option value="full-time">Full-time</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm text-muted">
          Mode
          <select value={mode} onChange={(event) => setMode(event.target.value as Mode)}>
            <option value="remote">Remote</option>
            <option value="hybrid">Hybrid</option>
            <option value="onsite">On-site</option>
          </select>
        </label>
      </div>
      <label className="flex flex-col gap-1 text-sm text-muted">
        Location
        <input value={location} onChange={(event) => setLocation(event.target.value)} />
      </label>
      <label className="flex flex-col gap-1 text-sm text-muted">
        Link
        <input value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://" />
      </label>
      <label className="flex flex-col gap-1 text-sm text-muted">
        Description, optional
        <textarea value={blurb} onChange={(event) => setBlurb(event.target.value)} placeholder="Paste the posting so the score can use it." />
      </label>
      {error ? <p className="text-sm text-amber">{error}</p> : null}
      <Button type="submit">Save to pipeline</Button>
    </form>
  );
}

function RoleCard({
  role,
  compact = false,
  onTailor,
}: {
  role: ScoredRole;
  compact?: boolean;
  onTailor: (seed: TailorSeed) => void;
}) {
  const tracked = useOfflane((state) => state.tracked.find((item) => item.roleId === role.id));
  const setStage = useOfflane((state) => state.setStage);
  const removeTracked = useOfflane((state) => state.removeTracked);
  const removeCustom = useOfflane((state) => state.removeCustom);
  const stage = tracked?.stage;

  return (
    <article className="rounded-2xl bg-surface p-4 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-widest text-faint">
            {kindLabel(role.kind)} · {modeLabel(role.mode)}
          </p>
          <h2 className="mt-1 font-display text-2xl leading-tight">{role.title}</h2>
          <p className="text-muted">
            {role.company} · {role.location}
          </p>
        </div>
        <ScoreMark match={role.match} />
      </div>
      <p className="mt-3 text-sm text-muted">{role.why}</p>
      {compact ? null : (
        <div className="mt-3 flex flex-col gap-1">
          <SkillLine keys={role.match.hits} tone="hit" />
          <SkillLine keys={role.match.missing} tone="miss" />
        </div>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        {role.url ? (
          <a href={role.url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-amber px-4 text-sm font-medium text-ink">
            Open careers
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        ) : null}
        <Button
          variant="line"
          onClick={() => onTailor({ company: role.company, role: role.title, jd: "" })}
        >
          Draft note
        </Button>
        {stage ? (
          <Button variant="quiet" onClick={() => (role.lane === "custom" ? removeCustom(role.id) : removeTracked(role.id))}>
            Remove
          </Button>
        ) : (
          <Button variant="line" onClick={() => setStage(role.id, "saved")}>
            Save
          </Button>
        )}
      </div>
      {stage ? <p className="mt-2 text-xs text-faint">In pipeline · {STAGES.find((item) => item.id === stage)?.label}</p> : null}
    </article>
  );
}

export function PipelineView() {
  const roles = useScoredRoles();
  const tracked = useOfflane((state) => state.tracked);
  const setStage = useOfflane((state) => state.setStage);
  const setNote = useOfflane((state) => state.setNote);
  const [stage, setFilter] = useState<Stage | "all">("all");
  const byId = new Map(roles.map((role) => [role.id, role]));
  const rows = tracked
    .map((item) => ({ item, role: byId.get(item.roleId) }))
    .filter((row) => row.role && (stage === "all" || row.item.stage === stage))
    .sort((a, b) => Date.parse(b.item.savedAt) - Date.parse(a.item.savedAt));

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-2">
        <Kicker>Pipeline</Kicker>
        <h1 className="font-display text-4xl leading-tight">What you actually sent.</h1>
        <p className="text-muted">Saved, applied, interview, offer, passed. Notes stay in this browser.</p>
      </header>
      <div className="flex gap-2 overflow-x-auto pb-1">
        <FilterChip on={stage === "all"} onClick={() => setFilter("all")} label={`All ${tracked.length}`} />
        {STAGES.map((item) => (
          <FilterChip
            key={item.id}
            on={stage === item.id}
            onClick={() => setFilter(item.id)}
            label={`${item.label} ${tracked.filter((row) => row.stage === item.id).length}`}
          />
        ))}
      </div>
      {rows.length === 0 ? (
        <p className="rounded-2xl bg-surface p-4 text-muted shadow-card">Nothing here yet. Save a role from the list.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {rows.map(({ item, role }) =>
            role ? (
              <article key={item.roleId} className="rounded-2xl bg-surface p-4 shadow-card">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-2xl leading-tight">{role.title}</h2>
                    <p className="text-muted">{role.company}</p>
                  </div>
                  <ScoreMark match={role.match} />
                </div>
                <label className="mt-3 flex flex-col gap-1 text-sm text-muted">
                  Stage
                  <select value={item.stage} onChange={(event) => setStage(item.roleId, event.target.value as Stage)}>
                    {STAGES.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="mt-3 flex flex-col gap-1 text-sm text-muted">
                  Note
                  <textarea value={item.note} onChange={(event) => setNote(item.roleId, event.target.value)} placeholder="Referral, date applied, follow-up." />
                </label>
              </article>
            ) : null,
          )}
        </div>
      )}
    </div>
  );
}

function FilterChip({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cx(
        "min-h-11 shrink-0 rounded-full px-4 text-sm tabular-nums",
        on ? "bg-amber font-medium text-ink" : "bg-surface text-muted shadow-card",
      )}
    >
      {label}
    </button>
  );
}

export function TailorView({ seed }: { seed: TailorSeed | null }) {
  const profile = useOfflane((state) => state.profile);
  const addCustom = useOfflane((state) => state.addCustom);
  const sharpen = useServerFn(draftNote);
  const [company, setCompany] = useState(seed?.company ?? "");
  const [role, setRole] = useState(seed?.role ?? "");
  const [jd, setJd] = useState(seed?.jd ?? "");
  const [kind, setKind] = useState<"cover" | "note">("note");
  const [pinned, setPinned] = useState<string | null>(null);
  const [pinKey, setPinKey] = useState("");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!seed) return;
    setCompany(seed.company);
    setRole(seed.role);
    if (seed.jd) setJd(seed.jd);
    setPinned(null);
    setMessage("");
    setSaved(false);
  }, [seed]);

  const match = useMemo(() => scoreJobText(jd, profile), [jd, profile]);
  const generated = useMemo(
    () => localNote({ kind, company, role, hits: match.hits, profile }),
    [kind, company, role, match.hits, profile],
  );
  const key = `${company}|${role}|${jd}|${kind}`;
  const text = pinKey === key && pinned !== null ? pinned : generated;

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-2">
        <Kicker>Tailor</Kicker>
        <h1 className="font-display text-4xl leading-tight">Paste a posting. Keep the facts.</h1>
        <p className="text-muted">
          The score and the first draft use only skills and proof already on your resume. Grok can tighten the wording. It is told not to invent experience.
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm text-muted">
          Company
          <input value={company} onChange={(event) => setCompany(event.target.value)} placeholder="Razorpay" />
        </label>
        <label className="flex flex-col gap-1 text-sm text-muted">
          Role
          <input value={role} onChange={(event) => setRole(event.target.value)} placeholder="Frontend intern" />
        </label>
      </div>
      <label className="flex flex-col gap-1 text-sm text-muted">
        Job description
        <textarea value={jd} onChange={(event) => setJd(event.target.value)} placeholder="Paste the posting here." />
      </label>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="line"
          onClick={() => {
            setJd(SAMPLE_JD);
            setCompany("Sample studio");
            setRole("Frontend Engineer Intern");
            setMessage("Sample posting filled in. It is not a live opening.");
          }}
        >
          Try a sample
        </Button>
        <Button
          variant={kind === "note" ? "primary" : "line"}
          onClick={() => setKind("note")}
          aria-pressed={kind === "note"}
        >
          LinkedIn note
        </Button>
        <Button
          variant={kind === "cover" ? "primary" : "line"}
          onClick={() => setKind("cover")}
          aria-pressed={kind === "cover"}
        >
          Cover note
        </Button>
      </div>

      <div className="rounded-2xl bg-surface p-4 shadow-card">
        <div className="flex items-start justify-between gap-3">
          <div>
            <Kicker>Fit</Kicker>
            <p className="mt-2 text-sm text-muted">
              {jd.trim().length < 40
                ? "Paste at least a few lines so the overlap means something."
                : match.hits.length === 0
                  ? "No resume skills showed up in that text."
                  : `${match.hits.length} resume skills show up in the posting.`}
            </p>
          </div>
          <ScoreMark match={jd.trim() ? match : { ...match, score: 0, label: "Stretch" }} />
        </div>
        <div className="mt-3 flex flex-col gap-1">
          <SkillLine keys={match.hits} tone="hit" />
          <SkillLine keys={match.missing} tone="miss" />
        </div>
      </div>

      <label className="flex flex-col gap-1 text-sm text-muted">
        Note
        <textarea
          className="min-h-48"
          value={text}
          onChange={(event) => {
            setPinned(event.target.value);
            setPinKey(key);
          }}
        />
      </label>
      <div className="flex flex-wrap gap-2">
        <Button
          onClick={() => {
            void navigator.clipboard.writeText(text).then(
              () => setMessage("Copied."),
              () => setMessage("Clipboard blocked. Select the note and copy it."),
            );
          }}
        >
          Copy note
        </Button>
        <Button
          variant="line"
          disabled={pending || jd.trim().length < 40}
          onClick={() => {
            setPending(true);
            setMessage("");
            void sharpen({
              data: { company, role, jd, kind, hits: labels(match.hits) },
            })
              .then((result) => {
                if (result.ok) {
                  setPinned(result.text);
                  setPinKey(key);
                  setMessage("Rewritten from your resume facts.");
                } else {
                  setMessage(result.error);
                }
              })
              .catch((error: unknown) => {
                setMessage(error instanceof Error ? error.message : "Could not draft.");
              })
              .finally(() => setPending(false));
          }}
        >
          {pending ? "Writing…" : "Sharpen with Grok"}
        </Button>
        <Button
          variant="line"
          disabled={!company.trim() || !role.trim()}
          onClick={() => {
            addCustom({
              company: company.trim(),
              title: role.trim(),
              kind: "internship",
              mode: "remote",
              location: "India",
              url: "",
              blurb: jd.trim(),
            });
            setSaved(true);
            setMessage("Saved to your pipeline as an internship. Change the stage there if it is full-time.");
          }}
        >
          Save role
        </Button>
      </div>
      {message ? <p className="text-sm text-muted">{message}</p> : null}
      {saved ? <p className="text-sm text-faint">Find it under Pipeline and Roles → Added.</p> : null}
    </div>
  );
}

export function YouView() {
  const profile = useOfflane((state) => state.profile);
  const setProfile = useOfflane((state) => state.setProfile);
  const addSkill = useOfflane((state) => state.addSkill);
  const removeSkill = useOfflane((state) => state.removeSkill);
  const addTitle = useOfflane((state) => state.addTitle);
  const removeTitle = useOfflane((state) => state.removeTitle);
  const resetProfile = useOfflane((state) => state.resetProfile);
  const resetDesk = useOfflane((state) => state.resetDesk);
  const [skill, setSkill] = useState("");
  const [title, setTitle] = useState("");
  const [confirm, setConfirm] = useState(false);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <Kicker>You</Kicker>
        <h1 className="font-display text-4xl leading-tight">{profile.name}</h1>
        <p className="text-muted">{profile.city} · loaded from your resume. Edits stay on this device.</p>
      </header>

      <label className="flex flex-col gap-1 text-sm text-muted">
        How you describe the search
        <textarea value={profile.headline} onChange={(event) => setProfile({ headline: event.target.value })} />
      </label>

      <section className="flex flex-col gap-2">
        <Kicker>Open to</Kicker>
        <div className="flex flex-wrap gap-2">
          <Toggle on={profile.internship} label="Internships" onClick={() => setProfile({ internship: !profile.internship })} />
          <Toggle on={profile.fullTime} label="Full-time" onClick={() => setProfile({ fullTime: !profile.fullTime })} />
          <Toggle on={profile.remote} label="Remote" onClick={() => setProfile({ remote: !profile.remote })} />
          <Toggle on={profile.relocate} label="Relocate" onClick={() => setProfile({ relocate: !profile.relocate })} />
        </div>
        <p className="text-sm text-faint">Turning relocate off lowers on-site roles outside Lucknow. Turning a type off lowers that type.</p>
      </section>

      <section className="flex flex-col gap-2">
        <Kicker>Search titles</Kicker>
        <p className="text-sm text-muted">These words fill the LinkedIn and Naukri links on Today.</p>
        <div className="flex flex-wrap gap-2">
          {profile.titles.map((item) => (
            <button key={item} type="button" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-surface px-3 text-sm shadow-card" onClick={() => removeTitle(item)}>
              {item}
              <span className="text-faint">Remove</span>
            </button>
          ))}
        </div>
        <form
          className="flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            addTitle(title);
            setTitle("");
          }}
        >
          <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Add a title" aria-label="Add a search title" />
          <Button type="submit" variant="line">
            Add
          </Button>
        </form>
      </section>

      <section className="flex flex-col gap-2">
        <Kicker>Skills used for scoring</Kicker>
        <div className="flex flex-wrap gap-2">
          {profile.skills.map((item) => (
            <button
              key={item}
              type="button"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-surface px-3 text-sm shadow-card"
              onClick={() => removeSkill(item)}
              aria-label={`Remove ${skillLabel(item)}`}
            >
              {skillLabel(item)}
              <span className="text-faint">Remove</span>
            </button>
          ))}
        </div>
        <form
          className="flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            addSkill(skill);
            setSkill("");
          }}
        >
          <input value={skill} onChange={(event) => setSkill(event.target.value)} placeholder="Add a skill" aria-label="Add a skill" />
          <Button type="submit" variant="line">
            Add
          </Button>
        </form>
      </section>

      <section className="flex flex-col gap-3">
        <Kicker>Experience on the resume</Kicker>
        {EXPERIENCE.map((item) => (
          <article key={item.org} className="rounded-2xl bg-surface p-4 shadow-card">
            <h2 className="font-medium">{item.role}</h2>
            <p className="text-sm text-muted">
              {item.org} · {item.when}
            </p>
            <p className="mt-2 text-sm text-fg">{item.detail}</p>
          </article>
        ))}
        {EDUCATION.map((item) => (
          <article key={item.school} className="rounded-2xl bg-surface p-4 shadow-card">
            <h2 className="font-medium">{item.program}</h2>
            <p className="text-sm text-muted">
              {item.school} · {item.when}
            </p>
          </article>
        ))}
        <p className="text-sm text-muted">
          {profile.email} · {profile.phone}
        </p>
        <p className="flex flex-col gap-1 text-sm">
          <a className="min-h-11 text-amber" href={profile.site} target="_blank" rel="noreferrer">
            Portfolio
          </a>
          <a className="min-h-11 text-amber" href={profile.github} target="_blank" rel="noreferrer">
            GitHub
          </a>
        </p>
      </section>

      <div className="flex flex-wrap gap-2">
        <Button variant="line" onClick={resetProfile}>
          Reset resume fields
        </Button>
        {confirm ? (
          <Button
            onClick={() => {
              resetDesk();
              setConfirm(false);
            }}
          >
            Confirm clear pipeline
          </Button>
        ) : (
          <Button variant="quiet" onClick={() => setConfirm(true)}>
            <Trash2 className="size-4" aria-hidden="true" />
            Clear pipeline
          </Button>
        )}
      </div>
    </div>
  );
}

function Toggle({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cx("min-h-11 rounded-full px-4 text-sm", on ? "bg-amber font-medium text-ink" : "bg-surface text-muted shadow-card")}
    >
      {label}
    </button>
  );
}
