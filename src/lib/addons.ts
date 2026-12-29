// Atelier accessories offered from the cart. They are not personalised, so they skip the M20 queue and remain
// covered by the 14-day right of withdrawal (unlike the engraved pieces).

import type { Branch } from "./types";

export type AddonCode = "inel-titan" | "kit-curatare" | "cutie-magnetica";

export interface Addon {
  code: AddonCode;
  name: string;
  description: string;
  priceBani: number;
  /** Only suggested when the cart holds pieces from these ateliers. */
  suggestedWith?: Branch[];
  /** Holds hand-sized pieces: not suggested when the cart has only mounted works. */
  smallPiecesOnly?: boolean;
}

export const ADDONS: Addon[] = [
  {
    code: "inel-titan",
    name: "Inel de prindere ranforsat din Titan Gr. 5",
    description: "Nu se deschide în joacă și nu ruginește: pentru medalioanele purtate zi de zi.",
    priceBani: 1900,
    suggestedWith: ["pet"],
  },
  {
    code: "kit-curatare",
    name: "Kit Profesional de Curățare & Lustruire Metale",
    description: "Microfibră specială și soluție de debavurare pentru alamă, argint și inox.",
    priceBani: 3900,
  },
  {
    code: "cutie-magnetica",
    name: "Cutie Cadou Rigidă cu Închidere Magnetică & Panglică",
    description: "Pentru întreaga comandă, gata de oferit.",
    priceBani: 2900,
    smallPiecesOnly: true,
  },
];

export const MAX_ADDON_QUANTITY = 10;

const BY_CODE = new Map(ADDONS.map((addon) => [addon.code, addon]));
export const getAddon = (code: string) => BY_CODE.get(code as AddonCode);

export type AddonQuantities = Partial<Record<AddonCode, number>>;

/** Add-ons worth showing for a cart, in catalogue order. */
export function suggestedAddons(branches: Branch[]): Addon[] {
  const onlyWorks = branches.every((branch) => branch === "art");
  return ADDONS.filter(
    (addon) =>
      (!addon.suggestedWith || addon.suggestedWith.some((branch) => branches.includes(branch))) &&
      !(addon.smallPiecesOnly && onlyWorks),
  );
}

export function addonsSubtotal(quantities: AddonQuantities): number {
  return Object.entries(quantities).reduce(
    (sum, [code, quantity]) => sum + (getAddon(code)?.priceBani ?? 0) * (quantity ?? 0),
    0,
  );
}

/** Validates add-ons sent to checkout; prices always come from the catalogue above, never from the client. */
export function parseAddons(raw: unknown): Array<{ addon: Addon; quantity: number }> | null {
  if (raw === undefined || raw === null || raw === "") return [];
  if (typeof raw !== "object" || Array.isArray(raw)) return null;
  const lines: Array<{ addon: Addon; quantity: number }> = [];
  for (const [code, quantity] of Object.entries(raw as Record<string, unknown>)) {
    const addon = getAddon(code);
    if (!addon || !Number.isInteger(quantity) || (quantity as number) < 0 || (quantity as number) > MAX_ADDON_QUANTITY) {
      return null;
    }
    if ((quantity as number) > 0) lines.push({ addon, quantity: quantity as number });
  }
  return lines;
}
