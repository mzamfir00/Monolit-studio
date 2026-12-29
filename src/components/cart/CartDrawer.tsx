"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowRight, CreditCard, Minus, Plus, Trash2, X } from "lucide-react";
import { EngravingDetails } from "@/components/engraving/EngravingDetails";
import { ATELIERS } from "@/lib/branches";
import { formatRon } from "@/lib/format";
import { BRANCHES } from "@/lib/types";
import { cartSubtotal, lineQuote, useCartStore, useHydrated, type CartItem } from "@/store/useCartStore";
import { CartAddons } from "./CartAddons";

function CartLine({ item, onNavigate }: { item: CartItem; onNavigate: () => void }) {
  const { updateQuantity, removeItem } = useCartStore();
  const quote = lineQuote(item);
  const atelier = ATELIERS[item.branch];
  return (
    <li className="grid gap-4 py-6">
      <div className="flex items-start justify-between gap-4">
        <div className="grid gap-1.5">
          <span
            data-branch={item.branch}
            className="eyebrow w-fit rounded-full border border-line bg-bg px-2 py-0.5 text-[10px] text-ink"
          >
            {atelier.shortName}
          </span>
          <Link href={`${atelier.href}/produs/${item.slug}`} onClick={onNavigate} className="font-medium hover:underline">
            {item.name}
          </Link>
        </div>
        <button
          type="button"
          onClick={() => removeItem(item.id)}
          aria-label={`Elimină ${item.name}`}
          className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted hover:bg-ink/5 hover:text-ink"
        >
          <Trash2 className="size-4" aria-hidden="true" />
        </button>
      </div>

      <EngravingDetails config={item.engraving} isWork={item.branch === "art"} />

      <div className="flex items-end justify-between gap-4">
        <div className="flex items-center rounded-branch border border-line">
          <button
            type="button"
            onClick={() => updateQuantity(item.id, item.quantity - 1)}
            disabled={item.quantity <= 1}
            aria-label={`Scade cantitatea pentru ${item.name}`}
            className="flex size-9 items-center justify-center disabled:opacity-30"
          >
            <Minus className="size-3.5" aria-hidden="true" />
          </button>
          <span className="w-9 text-center text-sm tabular-nums" aria-live="polite">
            {item.quantity}
          </span>
          <button
            type="button"
            onClick={() => updateQuantity(item.id, item.quantity + 1)}
            disabled={item.quantity >= item.maxQuantity}
            aria-label={`Crește cantitatea pentru ${item.name}`}
            className="flex size-9 items-center justify-center disabled:opacity-30"
          >
            <Plus className="size-3.5" aria-hidden="true" />
          </button>
        </div>
        <div className="text-right">
          <p className="font-semibold tabular-nums">{formatRon(quote.totalBani)}</p>
          <p className="text-xs text-muted tabular-nums">
            {formatRon(quote.unitBani)} / buc.
            {quote.discountPercent > 0 && ` · −${quote.discountPercent}% volum`}
          </p>
          {quote.setupFeeBani > 0 && (
            <p className="text-xs text-muted tabular-nums">incl. vectorizare {formatRon(quote.setupFeeBani)}</p>
          )}
        </div>
      </div>
    </li>
  );
}

/**
 * Slide-over Universal Cart. Mounted inside the page shell, so it inherits whichever atelier is on screen;
 * each line carries a badge themed in the branch it came from and its full engraving brief.
 */
export function CartDrawer() {
  const isOpen = useCartStore((state) => state.isOpen);
  return isOpen ? <CartDialog /> : null;
}

/**
 * A native modal dialog: focus stays inside, the page behind is inert, and closing returns focus to the opener.
 * It clips rather than hides its overflow: a hidden box can still be scrolled, and focusing the close button while
 * the panel slides in would scroll it sideways.
 */
function CartDialog() {
  const hydrated = useHydrated();
  const items = useCartStore((state) => state.items);
  const addons = useCartStore((state) => state.addons);
  const close = useCartStore((state) => state.close);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    const opener = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    if (dialog && !dialog.open) dialog.showModal();
    closeRef.current?.focus();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
      dialog?.close();
      opener?.focus({ preventScroll: true });
    };
  }, []);

  const lines = hydrated ? items : [];
  const pieces = lines.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="cart-title"
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      className="fixed inset-0 m-0 size-full max-h-none max-w-none overflow-clip bg-transparent p-0 text-ink backdrop:bg-transparent"
    >
      <div className="absolute inset-0 animate-fade-in bg-black/40 backdrop-blur-[2px]" onClick={close} aria-hidden="true" />
      <aside className="absolute inset-y-0 right-0 flex w-full max-w-lg animate-drawer-in flex-col border-l border-line bg-bg text-ink shadow-2xl">
        <header className="flex items-center justify-between border-b border-line px-6 py-5">
          <div>
            <h2 id="cart-title" className="display text-2xl">
              Coșul tău
            </h2>
            {pieces > 0 && (
              <p className="text-xs text-muted">
                {pieces} {pieces === 1 ? "piesă gravată" : "piese gravate"} la comandă
              </p>
            )}
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={close}
            aria-label="Închide coșul"
            className="flex size-10 items-center justify-center rounded-full hover:bg-ink/5"
          >
            <X className="size-5" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </header>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col justify-center gap-6 px-6">
            <p className="text-muted">
              Coșul tău este gol. Fiecare piesă se gravează la comandă — alege un atelier pentru a începe.
            </p>
            <ul className="grid gap-2">
              {BRANCHES.map((branch) => (
                <li key={branch}>
                  <Link
                    href={ATELIERS[branch].href}
                    onClick={close}
                    data-branch={branch}
                    className="flex items-center justify-between rounded-branch border border-line bg-bg px-4 py-3 text-ink transition-colors hover:bg-surface"
                  >
                    <span className="wordmark text-sm">{ATELIERS[branch].name}</span>
                    <span className="eyebrow text-muted">{ATELIERS[branch].category}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-6">
              <ul className="divide-y divide-line">
                {lines.map((item) => (
                  <CartLine key={item.id} item={item} onNavigate={close} />
                ))}
              </ul>
              <CartAddons items={lines} />
            </div>
            <footer className="grid gap-3 border-t border-line px-6 py-5">
              <div className="flex items-baseline justify-between">
                <span className="text-muted">Subtotal</span>
                <span className="display text-2xl tabular-nums">{formatRon(cartSubtotal(lines, addons))}</span>
              </div>
              <Link href="/checkout" onClick={close} className="btn btn-primary w-full">
                Finalizează comanda
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <p className="flex items-center gap-2 text-xs text-muted">
                <CreditCard className="size-3.5 shrink-0" aria-hidden="true" />
                Plata se face exclusiv cu cardul, prin Stripe. Nu livrăm ramburs.
              </p>
            </footer>
          </>
        )}
      </aside>
    </dialog>
  );
}
