import Link from "next/link";
import type { ReactNode } from "react";
import { ATELIERS, ATELIER_ORDER } from "@/lib/branches";
import { cn } from "@/lib/format";
import type { Atelier } from "@/lib/types";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { AnpcBadges } from "@/components/legal/AnpcBadges";
import { CookieNotice } from "@/components/legal/CookieNotice";
import { company } from "@/lib/server/company";
import { AtelierSwitcher } from "./AtelierSwitcher";
import { MobileMenu } from "./MobileMenu";
import { LogoSymbol, LogoWordmark } from "./Logo";

function navFor(atelier: Atelier): Array<[href: string, label: string]> {
  if (atelier === "umbrella") {
    return [
      ["/#ateliere", "Ateliere"],
      ["/cadouri", "Cadouri"],
      ["/#masini", "Mașinile M20"],
      ["/#proces", "Procesul"],
      ["/#plata", "Plata"],
    ];
  }
  const base = ATELIERS[atelier].href;
  return [
    [`${base}#colectia`, "Colecția"],
    ...(atelier === "corporate" ? ([[`${base}#volum`, "Calculator de volum"]] as Array<[string, string]>) : []),
    ...(atelier === "art" ? ([[`${base}#comanda`, "Fotografia ta"]] as Array<[string, string]>) : []),
    [`${base}#tehnica`, "Tehnica"],
    [`${base}#ateliere`, "Alte ateliere"],
  ];
}

/** The shop's logo with the section's label under it, set in that atelier's own typeface. */
function Brand({ atelier, className }: { atelier: Atelier; className?: string }) {
  const config = ATELIERS[atelier];
  return (
    <Link href={config.href} className={cn("flex min-w-0 items-center gap-3", className)}>
      <LogoSymbol className="h-9 text-metal" />
      <span className="grid gap-2">
        <LogoWordmark className="h-3.5 sm:h-4" />
        {atelier === "umbrella" ? (
          <span className="eyebrow whitespace-nowrap leading-none text-muted">{config.category}</span>
        ) : (
          <span className="wordmark text-[15px] sm:text-[16px]">{config.name}</span>
        )}
      </span>
    </Link>
  );
}

/** The atelier's own header: same links everywhere, a different architecture per atelier. */
function Masthead({ atelier }: { atelier: Atelier }) {
  const config = ATELIERS[atelier];
  const links = navFor(atelier);
  const label = `Navigare ${atelier === "umbrella" ? "principală" : config.name}`;
  // Phones get the same links, plus the gift pages, behind one button.
  const menu = (
    <MobileMenu
      label={label}
      links={links.some(([href]) => href === "/cadouri") ? links : [...links, ["/cadouri", "Cadouri pe ocazii"]]}
    />
  );

  switch (atelier) {
    case "jewelry":
      // Centred couture masthead: logo, spaced section label, then a whisper of navigation.
      return (
        <header className="border-b-[0.5px] border-line">
          <div className="relative mx-auto grid max-w-7xl justify-items-center gap-5 px-4 py-6 sm:px-6 md:py-7">
            <Link href={config.href} className="grid justify-items-center gap-3">
              <LogoSymbol className="h-8 text-metal" />
              <LogoWordmark className="h-4 sm:h-[18px]" />
              {/* The indent balances the tracking after the last letter, so the label stays centred. */}
              <span className="wordmark indent-[0.34em] text-sm">{config.name}</span>
            </Link>
            <nav aria-label={label} className="hidden items-center gap-10 text-xs uppercase tracking-[0.14em] md:flex">
              {links.map(([href, text]) => (
                <Link
                  key={href}
                  href={href}
                  className="border-b-[0.5px] border-transparent pb-1 text-muted hover:border-ink hover:text-ink"
                >
                  {text}
                </Link>
              ))}
            </nav>
            <div className="absolute right-4 top-1/2 -translate-y-1/2 md:hidden">{menu}</div>
          </div>
        </header>
      );
    case "corporate":
      // Ruled header: logo cell and one cell per link, sharing the page grid's 1px black rules.
      return (
        <header className="border-b border-grid">
          <div className="mx-auto flex h-16 max-w-7xl items-stretch justify-between px-4 sm:px-6">
            <Brand atelier={atelier} className="border-x border-grid px-4 sm:px-5" />
            <nav aria-label={label} className="hidden items-stretch md:flex">
              {links.map(([href, text]) => (
                <Link
                  key={href}
                  href={href}
                  className="flex items-center border-r border-grid px-5 text-xs font-semibold uppercase tracking-[0.04em] transition-colors first:border-l hover:bg-ink hover:text-panel"
                >
                  {text}
                </Link>
              ))}
            </nav>
            {menu}
          </div>
        </header>
      );
    case "art":
      // Gallery entrance: the section label large on the wall, visitor links beside it, the brass rail below.
      return (
        <header>
          <div className="mx-auto flex max-w-7xl items-end justify-between gap-6 px-4 pb-6 pt-7 sm:px-6">
            <Link href={config.href} className="flex min-w-0 items-center gap-4">
              <LogoSymbol className="h-12 text-metal" />
              <span className="grid gap-2">
                <LogoWordmark className="h-3.5" />
                <span className="wordmark text-2xl leading-none sm:text-[1.75rem]">{config.name}</span>
              </span>
            </Link>
            <nav aria-label={label} className="hidden items-center gap-7 text-[15px] md:flex">
              {links.map(([href, text]) => (
                <Link
                  key={href}
                  href={href}
                  className="text-muted underline-offset-8 transition-colors hover:text-ink hover:underline hover:decoration-accent"
                >
                  {text}
                </Link>
              ))}
            </nav>
            {menu}
          </div>
          <div aria-hidden="true" className="picture-rail" />
        </header>
      );
    case "vault":
      return (
        <header className="border-b border-line bg-bg/70">
          <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6">
            <Brand atelier={atelier} />
            <nav aria-label={label} className="hidden items-center gap-7 font-mono text-xs uppercase tracking-[0.04em] md:flex">
              {links.map(([href, text]) => (
                <Link key={href} href={href} className="text-muted transition-colors hover:text-accent">
                  {text}
                </Link>
              ))}
            </nav>
            {menu}
          </div>
        </header>
      );
    case "pet":
      return (
        <header className="border-b-2 border-dashed border-accent/20">
          <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6">
            <Brand atelier={atelier} />
            <nav aria-label={label} className="hidden items-center gap-1.5 md:flex">
              {links.map(([href, text]) => (
                <Link
                  key={href}
                  href={href}
                  className="rounded-full px-4 py-2 text-sm font-medium text-accent transition-colors hover:bg-panel"
                >
                  {text}
                </Link>
              ))}
            </nav>
            {menu}
          </div>
        </header>
      );
    default:
      return (
        <header className="border-b border-line">
          <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6">
            <Brand atelier={atelier} />
            <nav aria-label={label} className="hidden items-center gap-7 text-sm md:flex">
              {links.map(([href, text]) => (
                <Link key={href} href={href} className="text-muted transition-colors hover:text-ink">
                  {text}
                </Link>
              ))}
            </nav>
            {menu}
          </div>
        </header>
      );
  }
}

const FOOTER_RULE: Record<Atelier, string> = {
  umbrella: "border-t border-line",
  pet: "border-t-2 border-dashed border-accent/20",
  jewelry: "border-t-[0.5px] border-line",
  vault: "border-t border-line",
  corporate: "border-t border-grid",
  art: "border-t border-line-strong",
};

function SiteFooter({ atelier }: { atelier: Atelier }) {
  const config = ATELIERS[atelier];
  return (
    <footer className={cn("mt-24", FOOTER_RULE[atelier])}>
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        <div className="grid content-start gap-4">
          <LogoSymbol className="h-11 justify-self-start text-metal" />
          <LogoWordmark className="h-4" />
          <p className="max-w-xs text-sm text-muted">{config.tagline}</p>
        </div>
        <div className="grid content-start gap-3 text-sm">
          <p className="eyebrow text-muted">Ateliere</p>
          {ATELIER_ORDER.map((key) => (
            <Link key={key} href={ATELIERS[key].href} className="w-fit hover:underline">
              {ATELIERS[key].name}
            </Link>
          ))}
          <Link href="/cadouri" className="w-fit hover:underline">
            Cadouri pe ocazii
          </Link>
        </div>
        <div className="grid content-start gap-3 text-sm">
          <p className="eyebrow text-muted">Comenzi</p>
          <p>Plată exclusiv cu cardul, prin Stripe</p>
          <p>Fără ramburs — fiecare piesă e gravată pe numele tău</p>
          <p>Produsele personalizate sunt exceptate de la dreptul de retragere (OUG 34/2014)</p>
          <p>Livrare prin curier, cu AWB, în toată România</p>
        </div>
        <div className="grid content-start gap-3 text-sm">
          <p className="eyebrow text-muted">Atelierul</p>
          <p>3 × Gravograph M20</p>
          <p>Gravură cu diamant și frezare rotativă</p>
          <p>Curățare cu ultrasunete și lustruire manuală</p>
          <Link href="/#masini" className="w-fit hover:underline">
            Povestea mașinilor →
          </Link>
        </div>
      </div>
      <LegalBar />
    </footer>
  );
}

const LEGAL_LINKS: Array<[string, string]> = [
  ["/termeni-si-conditii", "Termeni și condiții"],
  ["/politica-confidentialitate", "Politica de confidențialitate"],
  ["/politica-retur", "Politica de retur"],
];

/** Seller identification (Legea 365/2002), legal pages and the ANPC badges, on every page of every atelier. */
function LegalBar() {
  const seller = company();
  return (
    <div className="border-t border-line">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
        <div className="grid gap-3">
          <nav aria-label="Informații legale" className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {LEGAL_LINKS.map(([href, label]) => (
              <Link key={href} href={href} className="hover:underline">
                {label}
              </Link>
            ))}
          </nav>
          <p className="text-xs text-muted">
            © {new Date().getFullYear()} {seller.legalName} · CUI {seller.cui} · {seller.regCom} · {seller.address}, {seller.city}
            , jud. {seller.county} · {seller.email} · Prețuri în RON
          </p>
        </div>
        <AnpcBadges />
      </div>
    </div>
  );
}

/** Page frame for one atelier: sets data-branch, so everything inside — cart included — wears its theme. */
export function BranchShell({ atelier, children }: { atelier: Atelier; children: ReactNode }) {
  return (
    <div data-branch={atelier} className="branch-shell flex min-h-dvh flex-col">
      <a
        href="#continut"
        className="sr-only z-50 bg-ink px-4 py-3 text-sm text-bg focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Sari la conținut
      </a>
      <AtelierSwitcher current={atelier} />
      <Masthead atelier={atelier} />
      <main id="continut" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <SiteFooter atelier={atelier} />
      <CartDrawer />
      <CookieNotice />
    </div>
  );
}
