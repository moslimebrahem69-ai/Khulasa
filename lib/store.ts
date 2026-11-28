"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Mode, Len, Lang } from "./brand";
import type { Result } from "./result";

export type Item = { id: string; videoId: string | null; url: string; title: string; channel: string; createdAt: number; mode: Mode; length: Len; lang: Lang; source: "video" | "text"; result: Result };
export type Prefs = { mode: Mode; length: Len; lang: Lang; userKey: string };
const defPrefs: Prefs = { mode: "smart", length: "medium", lang: "ar", userKey: "" };

type S = {
  items: Item[]; prefs: Prefs;
  addItem: (i: Item) => void; removeItem: (id: string) => void; setPrefs: (p: Partial<Prefs>) => void;
  clearItems: () => void; exportData: () => string; importData: (raw: string) => boolean;
};

export const useApp = create<S>()(
  persist(
    (set, get) => ({
      items: [], prefs: defPrefs,
      addItem: (i) => set((s) => ({ items: [i, ...s.items].slice(0, 100) })),
      removeItem: (id) => set((s) => ({ items: s.items.filter((x) => x.id !== id) })),
      setPrefs: (p) => set((s) => ({ prefs: { ...s.prefs, ...p } })),
      clearItems: () => set({ items: [] }),
      exportData: () => JSON.stringify({ app: "khulasa", v: 1, exportedAt: Date.now(), data: { items: get().items, prefs: { ...get().prefs, userKey: "" } } }),
      importData: (raw) => {
        try {
          const d = JSON.parse(raw);
          if (d?.app !== "khulasa" || !Array.isArray(d.data?.items)) return false;
          set((s) => ({ items: d.data.items, prefs: { ...s.prefs, ...d.data.prefs, userKey: s.prefs.userKey } }));
          return true;
        } catch { return false; }
      },
    }),
    { name: "khulasa-v1", skipHydration: true, version: 1 }
  )
);
