"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const KEY = "mg-cookie-notice";

/**
 * Informs about the strictly necessary storage the shop uses (cart, account session, this preference). There are
 * no analytics or advertising cookies, so there is nothing to opt into; the acknowledgement is kept in localStorage.
 * Kept to one short line, clear of the product page's price bar (globals.css) and below the cart, so it never covers
 * a purchase button.
 */
export function CookieNotice() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      setVisible(localStorage.getItem(KEY) === null);
    } catch {
      setVisible(true);
    }
  }, []);

  if (!visible) return null;

  function dismiss() {
    try {
      localStorage.setItem(KEY, JSON.stringify({ essentialOnly: true, at: new Date().toISOString() }));
    } catch {
      // Private mode: the notice simply returns next visit.
    }
    setVisible(false);
  }

  return (
    <div
      role="region"
      aria-label="Cookie-uri"
      className="cookie-notice fixed inset-x-3 bottom-3 z-40 mx-auto flex w-fit max-w-xl items-center gap-4 rounded-branch-lg border border-line-strong bg-bg py-2 pl-4 pr-2 text-xs text-ink shadow-xl"
    >
      <p className="text-muted">
        Folosim doar cookie-uri strict necesare.{" "}
        <Link href="/politica-confidentialitate#cookie" className="text-ink underline underline-offset-4">
          Detalii
        </Link>
      </p>
      <button type="button" onClick={dismiss} className="btn btn-primary min-h-9 shrink-0 px-4 text-xs">
        Am înțeles
      </button>
    </div>
  );
}
