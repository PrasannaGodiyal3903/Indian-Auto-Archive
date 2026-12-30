"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface ArchiveStore {
  favourites: string[]; // vehicle keys: `${manufacturerSlug}/${slug}/${modelYear}`
  compareList: string[]; // up to 3 vehicle slugs e.g. "tata-altroz"
  searchOpen: boolean;
  toggleFavourite: (key: string) => void;
  isFavourite: (key: string) => boolean;
  toggleCompare: (slugKey: string) => void;
  removeCompare: (slugKey: string) => void;
  clearCompare: () => void;
  setSearchOpen: (open: boolean) => void;
}

export const useArchiveStore = create<ArchiveStore>()(
  persist(
    (set, get) => ({
      favourites: ["byd/seal/2025", "tata/altroz/2025"],
      compareList: ["tata-altroz", "hyundai-i20"],
      searchOpen: false,
      toggleFavourite: (key) =>
        set((state) => ({
          favourites: state.favourites.includes(key)
            ? state.favourites.filter((k) => k !== key)
            : [...state.favourites, key],
        })),
      isFavourite: (key) => get().favourites.includes(key),
      toggleCompare: (slugKey) =>
        set((state) => {
          if (state.compareList.includes(slugKey)) {
            return {
              compareList: state.compareList.filter((item) => item !== slugKey),
            };
          }
          if (state.compareList.length >= 3) {
            return {
              compareList: [...state.compareList.slice(1), slugKey],
            };
          }
          return {
            compareList: [...state.compareList, slugKey],
          };
        }),
      removeCompare: (slugKey) =>
        set((state) => ({
          compareList: state.compareList.filter((item) => item !== slugKey),
        })),
      clearCompare: () => set({ compareList: [] }),
      setSearchOpen: (open) => set({ searchOpen: open }),
    }),
    {
      name: "indian-auto-archive-state",
      partialize: (state) => ({
        favourites: state.favourites,
        compareList: state.compareList,
      }),
    }
  )
);
