"use client";

import { Minus, Plus } from "lucide-react";
import { ADDONS, MAX_ADDON_QUANTITY, suggestedAddons, type Addon, type AddonCode } from "@/lib/addons";
import { formatRon } from "@/lib/format";
import { useCartStore, type CartItem } from "@/store/useCartStore";

/** Small line drawings of the accessories (no product photography yet), in the drawer's own colours. */
function AddonArt({ code }: { code: AddonCode }) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.4,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  } as const;
  return (
    <svg viewBox="0 0 64 48" className="h-12 w-16 text-metal" aria-hidden="true">
      {code === "inel-titan" && (
        <>
          <ellipse cx="30" cy="24" rx="15" ry="15" {...common} />
          <ellipse cx="30" cy="24" rx="11.5" ry="11.5" {...common} strokeDasharray="2 2.4" />
          <path d="M42 15 l5 -4" {...common} />
        </>
      )}
      {code === "kit-curatare" && (
        <>
          <rect x="12" y="17" width="12" height="22" rx="2" {...common} />
          <path d="M15 17 v-4 h6 v4 M18 13 v-3 h5" {...common} />
          <path d="M30 22 q8 -6 18 0 q-4 8 0 16 q-10 5 -18 0 q4 -8 0 -16Z" {...common} />
        </>
      )}
      {code === "cutie-magnetica" && (
        <>
          <rect x="12" y="18" width="40" height="22" rx="1.5" {...common} />
          <path d="M12 25 h40 M32 18 v22" {...common} />
          <path d="M32 18 q-8 -9 -12 -3 q2 4 12 3 q10 1 12 -3 q-4 -6 -12 3" {...common} />
        </>
      )}
    </svg>
  );
}

function AddonCard({ addon, quantity }: { addon: Addon; quantity: number }) {
  const setAddon = useCartStore((state) => state.setAddon);
  return (
    <li className="grid w-[15.5rem] shrink-0 snap-start content-between gap-3 rounded-branch border border-line bg-surface p-4">
      <div className="grid gap-2">
        <AddonArt code={addon.code} />
        <p className="text-sm leading-snug font-medium">{addon.name}</p>
        <p className="text-xs leading-relaxed text-muted">{addon.description}</p>
      </div>
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-semibold tabular-nums">+{formatRon(addon.priceBani)}</span>
        {quantity === 0 ? (
          <button
            type="button"
            onClick={() => setAddon(addon.code, 1)}
            aria-label={`Adaugă ${addon.name}`}
            className="btn btn-ghost min-h-9 px-3 text-xs"
          >
            <Plus className="size-3.5" aria-hidden="true" />
            Adaugă
          </button>
        ) : (
          <div className="flex items-center rounded-branch border border-line bg-bg">
            <button
              type="button"
              onClick={() => setAddon(addon.code, quantity - 1)}
              aria-label={`Scade cantitatea pentru ${addon.name}`}
              className="flex size-8 items-center justify-center"
            >
              <Minus className="size-3.5" aria-hidden="true" />
            </button>
            <span className="w-7 text-center text-sm tabular-nums" aria-live="polite">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setAddon(addon.code, quantity + 1)}
              disabled={quantity >= MAX_ADDON_QUANTITY}
              aria-label={`Crește cantitatea pentru ${addon.name}`}
              className="flex size-8 items-center justify-center disabled:opacity-30"
            >
              <Plus className="size-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </li>
  );
}

/**
 * "Desăvârșește comanda": atelier accessories offered inside the cart. The titanium split ring only appears next
 * to pet tags; anything already added stays visible so it can be removed.
 */
export function CartAddons({ items }: { items: CartItem[] }) {
  const addons = useCartStore((state) => state.addons);
  const suggested = new Set(suggestedAddons([...new Set(items.map((item) => item.branch))]).map((addon) => addon.code));
  const shown = ADDONS.filter((addon) => suggested.has(addon.code) || (addons[addon.code] ?? 0) > 0);
  if (shown.length === 0) return null;
  return (
    <section aria-labelledby="cart-addons-title" className="grid gap-3 border-t border-line py-6">
      <div className="flex items-baseline justify-between gap-3">
        <h3 id="cart-addons-title" className="eyebrow text-metal-text">
          Desăvârșește comanda
        </h3>
        <span className="text-xs text-muted">Accesorii fără gravură · retur 14 zile</span>
      </div>
      <ul className="-mx-6 flex snap-x snap-mandatory scroll-px-6 gap-3 overflow-x-auto px-6 pb-2 [scrollbar-width:thin]">
        {shown.map((addon) => (
          <AddonCard key={addon.code} addon={addon} quantity={addons[addon.code] ?? 0} />
        ))}
      </ul>
    </section>
  );
}
