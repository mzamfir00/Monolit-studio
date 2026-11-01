"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Cookie } from "lucide-react";

const KEY = "mg-cookie-notice";

/**
 * Informs about the strictly necessary storage the shop uses (cart, account session, this preference). There are
 * no analytics or advertising cookies, so there is nothing to opt into; the acknowledgement is kept in localStorage.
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
      className="fixed inset-x-3 bottom-3 z-50 mx-auto flex max-w-2xl flex-wrap items-center gap-4 rounded-branch-lg border border-line-strong bg-bg/95 p-4 text-sm text-ink shadow-xl backdrop-blur sm:flex-nowrap"
    >
      <Cookie className="hidden size-5 shrink-0 text-metal sm:block" strokeWidth={1.5} aria-hidden="true" />
      <p className="min-w-0 flex-1 text-muted">
        Folosim doar cookie-uri și stocare locală strict necesare: coșul, autentificarea în cont și această preferință. Fără
        cookie-uri de analiză sau publicitate.{" "}
        <Link href="/politica-confidentialitate#cookie" className="text-ink underline underline-offset-4">
          Detalii
        </Link>
      </p>
      <button type="button" onClick={dismiss} className="btn btn-primary min-h-10 shrink-0 px-5">
        Am înțeles
      </button>
    </div>
  );
}
