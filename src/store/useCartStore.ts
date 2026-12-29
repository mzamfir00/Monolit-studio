"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { MAX_ADDON_QUANTITY, addonsSubtotal, type AddonCode, type AddonQuantities } from "@/lib/addons";
import type { EngravingConfig } from "@/lib/engraving";
import { quoteLine, type LinePricing } from "@/lib/pricing";
import type { Branch } from "@/lib/types";

/** One configured piece. Lines from every branch live side by side in the Universal Cart. */
export interface CartItem {
  id: string;
  branch: Branch;
  slug: string;
  name: string;
  quantity: number;
  /** Blanks in stock when the item was added — the quantity ceiling. */
  maxQuantity: number;
  pricing: LinePricing;
  engraving: EngravingConfig;
  addedAt: number;
}

export type NewCartItem = Omit<CartItem, "id" | "addedAt">;

interface CartState {
  items: CartItem[];
  /** Atelier accessories (src/lib/addons.ts), by code. */
  addons: AddonQuantities;
  isOpen: boolean;
  open: () => void;
  close: () => void;
  /** Adds a configured piece; an identical configuration of the same product just raises the quantity. */
  addItem: (item: NewCartItem) => void;
  updateQuantity: (id: string, quantity: number) => void;
  removeItem: (id: string) => void;
  /** Sets an accessory's quantity; 0 removes it. */
  setAddon: (code: AddonCode, quantity: number) => void;
  /** Replaces the price snapshot of every line with the server's current one (same order as `items`). */
  reprice: (lines: Array<Pick<CartItem, "pricing" | "maxQuantity">>) => void;
  clear: () => void;
}

const sameEngraving = (a: CartItem | NewCartItem, b: CartItem | NewCartItem) =>
  a.slug === b.slug && JSON.stringify(a.engraving) === JSON.stringify(b.engraving);

const clamp = (quantity: number, max: number) => Math.min(Math.max(1, Math.round(quantity) || 1), Math.max(1, max));

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      addons: {},
      isOpen: false,
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
      addItem: (item) =>
        set((state) => {
          const existing = state.items.find((candidate) => sameEngraving(candidate, item));
          const items = existing
            ? state.items.map((candidate) =>
                candidate === existing
                  ? { ...candidate, quantity: clamp(candidate.quantity + item.quantity, item.maxQuantity) }
                  : candidate,
              )
            : [
                ...state.items,
                { ...item, quantity: clamp(item.quantity, item.maxQuantity), id: crypto.randomUUID(), addedAt: Date.now() },
              ];
          return { items, isOpen: true };
        }),
      updateQuantity: (id, quantity) =>
        set((state) => ({
          items: state.items.map((item) => (item.id === id ? { ...item, quantity: clamp(quantity, item.maxQuantity) } : item)),
        })),
      removeItem: (id) =>
        set((state) => {
          const items = state.items.filter((item) => item.id !== id);
          // Accessories travel with engraved pieces; an empty cart drops them too.
          return items.length > 0 ? { items } : { items, addons: {} };
        }),
      setAddon: (code, quantity) =>
        set((state) => {
          const next = Math.min(Math.max(0, Math.round(quantity) || 0), MAX_ADDON_QUANTITY);
          const addons = { ...state.addons };
          if (next === 0) delete addons[code];
          else addons[code] = next;
          return { addons };
        }),
      reprice: (lines) =>
        set((state) =>
          lines.length === state.items.length
            ? { items: state.items.map((item, index) => ({ ...item, ...lines[index] })) }
            : state,
        ),
      clear: () => set({ items: [], addons: {} }),
    }),
    {
      name: "maison-gravure-cart",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items, addons: state.addons }),
      // v0 lines carried no engraving configuration and cannot be produced — drop them.
      migrate: () => ({ items: [] }),
    },
  ),
);

export const lineQuote = (item: CartItem) => quoteLine(item.pricing, item.quantity);
export const cartCount = (items: CartItem[]) => items.reduce((sum, item) => sum + item.quantity, 0);
/** Engraved pieces plus atelier accessories. */
export const cartSubtotal = (items: CartItem[], addons: AddonQuantities = {}) =>
  items.reduce((sum, item) => sum + lineQuote(item).totalBani, 0) + addonsSubtotal(addons);

const noopSubscribe = () => () => {};

/** False during SSR and hydration, true afterwards — gates UI that depends on persisted state. */
export function useHydrated() {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}
