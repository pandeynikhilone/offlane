import { useMemo } from "react";
import { ROLES } from "@/data/roles";
import { scoreCustom, scoreTarget, type ScoredRole } from "@/lib/score";
import { useOfflane } from "@/lib/store";

export function useScoredRoles(): ScoredRole[] {
  const profile = useOfflane((state) => state.profile);
  const custom = useOfflane((state) => state.custom);

  return useMemo(() => {
    const seeded: ScoredRole[] = ROLES.map((role) => ({
      id: role.id,
      company: role.company,
      title: role.title,
      kind: role.kind,
      mode: role.mode,
      location: role.location,
      lane: role.lane,
      why: role.why,
      url: role.url,
      match: scoreTarget(role, profile),
    }));
    const added: ScoredRole[] = custom.map((role) => ({
      id: role.id,
      company: role.company,
      title: role.title,
      kind: role.kind,
      mode: role.mode,
      location: role.location,
      lane: "custom",
      why: role.blurb.trim() ? "Scored from the description you pasted." : "Added by you. Paste a description on Tailor for a tighter score.",
      url: role.url,
      match: scoreCustom(role, profile),
    }));
    const laneOrder: Record<ScoredRole["lane"], number> = {
      product: 0,
      custom: 1,
      campus: 2,
      services: 3,
    };
    return [...seeded, ...added].sort((a, b) => {
      const score = b.match.score - a.match.score;
      if (score !== 0) return score;
      const lane = laneOrder[a.lane] - laneOrder[b.lane];
      if (lane !== 0) return lane;
      if (a.kind !== b.kind) return a.kind === "internship" ? -1 : 1;
      return a.company.localeCompare(b.company);
    });
  }, [profile, custom]);
}
