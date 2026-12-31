"use client";

import Link from "next/link";
import { useEffect } from "react";
import { LogoSymbol, LogoWordmark } from "@/components/shell/Logo";

// Shown when a page fails to render (the database is unreachable, for example). It cannot use BranchShell, which
// reads the server's configuration, so it sets the hub's theme itself.
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <div data-branch="umbrella" className="branch-shell grid min-h-dvh place-items-center">
      <main className="mx-auto grid max-w-2xl justify-items-center gap-6 px-4 py-20 text-center">
        <p className="flex items-center gap-3">
          <LogoSymbol className="h-8 text-metal" />
          <LogoWordmark className="h-[18px]" />
        </p>
        <h1 className="display text-h2">Pagina nu s-a putut încărca.</h1>
        <p className="text-lg text-muted">
          Problema e la noi, nu la tine. Coșul tău a rămas salvat pe acest dispozitiv. Mai încearcă o dată peste câteva secunde.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <button type="button" onClick={reset} className="btn btn-primary">
            Încearcă din nou
          </button>
          <Link href="/" className="btn btn-ghost">
            Pagina principală
          </Link>
        </div>
        {error.digest && <p className="text-sm text-muted">Cod pentru atelier: {error.digest}</p>}
      </main>
    </div>
  );
}
