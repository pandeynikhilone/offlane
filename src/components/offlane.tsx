import { useEffect, useState } from "react";
import { CalendarCheck, Compass, FileText, ListChecks, User } from "lucide-react";
import { PipelineView, RolesView, TailorView, TodayView, YouView, type TailorSeed } from "@/components/desk";
import { cx } from "@/components/bits";
import { useOfflane } from "@/lib/store";

type View = "today" | "roles" | "pipeline" | "tailor" | "you";

const NAV: { id: View; label: string; icon: typeof Compass }[] = [
  { id: "today", label: "Today", icon: CalendarCheck },
  { id: "roles", label: "Roles", icon: Compass },
  { id: "pipeline", label: "Pipeline", icon: ListChecks },
  { id: "tailor", label: "Tailor", icon: FileText },
  { id: "you", label: "You", icon: User },
];

export function Offlane() {
  const [view, setView] = useState<View>("today");
  const [seed, setSeed] = useState<TailorSeed | null>(null);

  useEffect(() => {
    void useOfflane.persist.rehydrate();
  }, []);

  function openTailor(next: TailorSeed) {
    setSeed({ ...next, jd: next.jd });
    setView("tailor");
  }

  return (
    <div className="min-h-screen bg-bg text-fg">
      <div className="md:grid md:grid-cols-[15rem_minmax(0,1fr)]">
        <aside className="sticky top-0 z-20 hidden h-screen flex-col border-r border-line bg-bg px-4 py-6 md:flex">
          <Brand />
          <nav className="mt-8 flex flex-col gap-1" aria-label="Sections">
            {NAV.map((item) => (
              <NavButton key={item.id} item={item} current={view} onSelect={setView} />
            ))}
          </nav>
          <p className="mt-auto text-xs text-faint">Pipeline and edits stay in this browser.</p>
        </aside>

        <div className="min-w-0">
          <header className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-bg px-4 py-3 md:hidden">
            <Brand />
            <p className="text-xs text-faint">Lucknow</p>
          </header>
          <main className="mx-auto w-full max-w-3xl px-4 pt-6 pb-28 md:px-8 md:pt-10 md:pb-16">
            <div hidden={view !== "today"}>
              <TodayView onRoles={() => setView("roles")} onTailor={openTailor} />
            </div>
            <div hidden={view !== "roles"}>
              <RolesView onTailor={openTailor} />
            </div>
            <div hidden={view !== "pipeline"}>
              <PipelineView />
            </div>
            <div hidden={view !== "tailor"}>
              <TailorView seed={seed} />
            </div>
            <div hidden={view !== "you"}>
              <YouView />
            </div>
          </main>
        </div>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg md:hidden" aria-label="Sections">
        <div className="grid grid-cols-5">
          {NAV.map((item) => (
            <NavButton key={item.id} item={item} current={view} onSelect={setView} stacked />
          ))}
        </div>
      </nav>
    </div>
  );
}

function Brand() {
  return (
    <p className="font-display text-2xl leading-none tracking-tight text-fg">
      Off<span className="text-amber italic">lane</span>
    </p>
  );
}

function NavButton({
  item,
  current,
  onSelect,
  stacked = false,
}: {
  item: (typeof NAV)[number];
  current: View;
  onSelect: (view: View) => void;
  stacked?: boolean;
}) {
  const Icon = item.icon;
  const on = current === item.id;
  return (
    <button
      type="button"
      aria-current={on ? "page" : undefined}
      onClick={() => onSelect(item.id)}
      className={cx(
        "flex min-h-11 items-center gap-2 rounded-xl px-2 text-sm",
        stacked ? "flex-col justify-center gap-1 px-1 py-2 text-xs" : "justify-start",
        on ? "text-amber" : "text-faint",
      )}
    >
      <Icon className="size-5" aria-hidden="true" />
      {item.label}
    </button>
  );
}
