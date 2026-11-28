import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEFAULT_PROFILE, canonicalSkill, type Profile } from "@/data/resume";
import type { Kind, Mode } from "@/data/roles";

export type Stage = "saved" | "applied" | "interview" | "offer" | "passed";

export interface CustomRole {
  id: string;
  company: string;
  title: string;
  kind: Kind;
  mode: Mode;
  location: string;
  url: string;
  blurb: string;
}

export interface Tracked {
  roleId: string;
  stage: Stage;
  note: string;
  savedAt: string;
  appliedAt?: string;
}

export interface Checks {
  day: string;
  scan: boolean;
  apply: boolean;
  outreach: boolean;
}

interface OfflaneState {
  profile: Profile;
  custom: CustomRole[];
  tracked: Tracked[];
  checks: Checks;
  setProfile: (patch: Partial<Profile>) => void;
  addSkill: (skill: string) => void;
  removeSkill: (skill: string) => void;
  addTitle: (title: string) => void;
  removeTitle: (title: string) => void;
  resetProfile: () => void;
  addCustom: (role: Omit<CustomRole, "id">) => string;
  removeCustom: (id: string) => void;
  setStage: (roleId: string, stage: Stage) => void;
  setNote: (roleId: string, note: string) => void;
  removeTracked: (roleId: string) => void;
  toggleCheck: (key: "scan" | "apply" | "outreach") => void;
  resetDesk: () => void;
}

export function dayKey(date = new Date()): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function blankChecks(): Checks {
  return { day: dayKey(), scan: false, apply: false, outreach: false };
}

export const useOfflane = create<OfflaneState>()(
  persist(
    (set, get) => ({
      profile: DEFAULT_PROFILE,
      custom: [],
      tracked: [],
      checks: blankChecks(),
      setProfile: (patch) => set({ profile: { ...get().profile, ...patch } }),
      addSkill: (skill) => {
        const key = canonicalSkill(skill);
        if (!key || get().profile.skills.includes(key)) return;
        set({ profile: { ...get().profile, skills: [...get().profile.skills, key] } });
      },
      removeSkill: (skill) =>
        set({
          profile: { ...get().profile, skills: get().profile.skills.filter((item) => item !== skill) },
        }),
      addTitle: (title) => {
        const value = title.trim();
        if (!value || get().profile.titles.some((item) => item.toLowerCase() === value.toLowerCase())) return;
        set({ profile: { ...get().profile, titles: [...get().profile.titles, value] } });
      },
      removeTitle: (title) =>
        set({
          profile: { ...get().profile, titles: get().profile.titles.filter((item) => item !== title) },
        }),
      resetProfile: () => set({ profile: DEFAULT_PROFILE }),
      addCustom: (role) => {
        const id = `custom-${crypto.randomUUID()}`;
        const savedAt = new Date().toISOString();
        set({
          custom: [...get().custom, { ...role, id }],
          tracked: [...get().tracked.filter((item) => item.roleId !== id), { roleId: id, stage: "saved", note: "", savedAt }],
        });
        return id;
      },
      removeCustom: (id) =>
        set({
          custom: get().custom.filter((item) => item.id !== id),
          tracked: get().tracked.filter((item) => item.roleId !== id),
        }),
      setStage: (roleId, stage) => {
        const now = new Date().toISOString();
        const existing = get().tracked.find((item) => item.roleId === roleId);
        if (!existing) {
          set({
            tracked: [
              ...get().tracked,
              {
                roleId,
                stage,
                note: "",
                savedAt: now,
                appliedAt: stage === "applied" || stage === "interview" || stage === "offer" ? now : undefined,
              },
            ],
          });
          return;
        }
        set({
          tracked: get().tracked.map((item) =>
            item.roleId === roleId
              ? {
                  ...item,
                  stage,
                  appliedAt:
                    item.appliedAt ??
                    (stage === "applied" || stage === "interview" || stage === "offer" ? now : undefined),
                }
              : item,
          ),
        });
      },
      setNote: (roleId, note) =>
        set({
          tracked: get().tracked.map((item) => (item.roleId === roleId ? { ...item, note } : item)),
        }),
      removeTracked: (roleId) => set({ tracked: get().tracked.filter((item) => item.roleId !== roleId) }),
      toggleCheck: (key) => {
        const today = dayKey();
        const checks = get().checks.day === today ? get().checks : blankChecks();
        set({ checks: { ...checks, day: today, [key]: !checks[key] } });
      },
      resetDesk: () =>
        set({
          profile: DEFAULT_PROFILE,
          custom: [],
          tracked: [],
          checks: blankChecks(),
        }),
    }),
    {
      name: "offlane-v1",
      skipHydration: true,
      partialize: (state) => ({
        profile: state.profile,
        custom: state.custom,
        tracked: state.tracked,
        checks: state.checks,
      }),
    },
  ),
);
