import type { Metadata } from "next";
import Link from "next/link";
import { Ban, CreditCard, ShieldCheck } from "lucide-react";
import { ProofOfCraft } from "@/components/craft/ProofOfCraft";
import { OccasionList, pickVaried } from "@/components/gifts/OccasionList";
import { AtelierDoors, type Door } from "@/components/home/AtelierDoors";
import { Guilloche } from "@/components/home/Guilloche";
import { HeroEngraver, type EngraverPiece } from "@/components/home/HeroEngraver";
import { ProductCard, lowestUnitPrice } from "@/components/product/ProductCard";
import { ProductVisual, engravingSpot } from "@/components/product/ProductVisual";
import { JsonLd } from "@/components/seo/JsonLd";
import { ATELIERS } from "@/lib/branches";
import { BRAND_NAME } from "@/lib/brand";
import { DEFAULT_FONT, getFont } from "@/lib/engraving";
import { formatRon } from "@/lib/format";
import { getActiveProducts } from "@/lib/server/catalog";
import { pageMetadata } from "@/lib/site";
import { websiteLd } from "@/lib/structured-data";
import { BRANCHES, type Branch, type CatalogProduct } from "@/lib/types";
import { MACHINES, MACHINE_ORDER, WORKFLOW_STEPS } from "@/lib/workshop";

const SECTION = "mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24";

const signatureOf = (products: CatalogProduct[], branch: Branch) =>
  products.find((product) => product.branch === branch && product.slug === ATELIERS[branch].heroProductSlug) ??
  products.find((product) => product.branch === branch);

/** Nouns of the pieces a visitor can try a name on; works of art carry only a small title plate, so Tablouri is absent. */
const TRY_ON: Partial<Record<Branch, { label: string; cta: string }>> = {
  pet: { label: "Medalion", cta: "Continuă cu medalionul" },
  jewelry: { label: "Pandantiv", cta: "Continuă cu pandantivul" },
  vault: { label: "Brichetă", cta: "Continuă cu bricheta" },
  corporate: { label: "Breloc", cta: "Continuă cu brelocul" },
};

function engraverPieces(products: CatalogProduct[]): EngraverPiece[] {
  return BRANCHES.flatMap((branch) => {
    const noun = TRY_ON[branch];
    // The nouns above name the signature pieces, so a replacement piece would be mislabelled.
    const product = products.find((candidate) => candidate.slug === ATELIERS[branch].heroProductSlug);
    if (!noun || !product) return [];
    const font = getFont(DEFAULT_FONT[branch]);
    return {
      ...noun,
      ...engravingSpot(product),
      slug: product.slug,
      href: `${ATELIERS[branch].href}/produs/${product.slug}`,
      price: formatRon(product.priceBani),
      maxChars: product.maxCharsPerLine,
      sample: product.sampleEngraving,
      fontFamily: font.cssFamily,
      uppercase: font.uppercase,
      blank: (
        <ProductVisual product={product} engraving={{ lines: [], fontFamily: font.cssFamily }} className="block size-full" />
      ),
    };
  });
}

function Hero({ products }: { products: CatalogProduct[] }) {
  const pieces = engraverPieces(products);
  const intro = (
    <div className="animate-rise">
      {/* Set line by line, and the lead given its height on phones, so the web fonts swap in without moving the piece. */}
      <h1 className="display text-[clamp(min(2.9rem,11.8vw),6vw,4.75rem)] leading-[1.04] *:block *:whitespace-nowrap">
        <span>Gravură mecanică,</span> <em className="text-accent">pentru o viață</em> <em className="text-accent">întreagă.</em>
      </h1>
      <p className="mt-5 max-w-lg text-lg leading-relaxed text-muted max-[26.5rem]:min-h-[4lh] lg:mt-6">
        {ATELIERS.umbrella.heroLead}
      </p>
    </div>
  );
  return (
    <section className="texture relative overflow-hidden border-b border-line">
      {pieces.length > 0 ? (
        <HeroEngraver
          pieces={pieces}
          intro={intro}
          backdrop={<Guilloche className="absolute inset-0 size-full animate-spin-slow text-metal opacity-70" />}
        />
      ) : (
        <div className={SECTION}>{intro}</div>
      )}
    </section>
  );
}

function Ateliers({ products }: { products: CatalogProduct[] }) {
  const doors: Door[] = BRANCHES.flatMap((branch) => {
    const collection = products.filter((product) => product.branch === branch);
    const signature = signatureOf(products, branch);
    if (!signature) return [];
    return { branch, signature, count: collection.length, fromBani: Math.min(...collection.map(lowestUnitPrice)) };
  });
  return (
    <section id="ateliere" className="scroll-mt-16 border-b border-line">
      <div className={SECTION}>
        <div className="mb-10 grid gap-4 lg:mb-12 lg:grid-cols-12 lg:items-end">
          <h2 className="display text-h2 lg:col-span-7">Fiecare atelier are limba lui.</h2>
          <p className="text-muted lg:col-span-5">
            Aceleași mașini și același standard de execuție, dar alt metal, altă tehnică și altă estetică. Piesele din toate intră
            în același coș.
          </p>
        </div>
        <AtelierDoors doors={doors} />
      </div>
    </section>
  );
}

function Gifts({ products }: { products: CatalogProduct[] }) {
  return (
    <section id="cadouri" className="scroll-mt-16 border-b border-line bg-surface">
      <div className={SECTION}>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 lg:mb-10">
          <h2 className="display max-w-2xl text-h2">Cadouri, după ocazie.</h2>
          <p className="max-w-md text-muted">Piese din toate atelierele, adunate pe motivul pentru care le dăruiești.</p>
        </div>
        <OccasionList products={products} heading="h3" />
      </div>
    </section>
  );
}

/**
 * Pieces for the showcase: the ones the owner marked as masterpieces, taking turns between ateliers, without the
 * signature pieces already shown above; topped up from the rest of the catalogue to fill whole rows of four.
 */
function showcase(products: CatalogProduct[]): CatalogProduct[] {
  const shown = new Set(BRANCHES.map((branch) => signatureOf(products, branch)?.slug));
  const rest = products.filter((product) => !shown.has(product.slug));
  const takeTurns = (list: CatalogProduct[]) => {
    const queues = BRANCHES.map((branch) => list.filter((product) => product.branch === branch));
    return Array.from({ length: Math.max(0, ...queues.map((queue) => queue.length)) }, (_, turn) =>
      queues.flatMap((queue) => queue[turn] ?? []),
    ).flat();
  };
  const featured = takeTurns(rest.filter((product) => product.isFeatured));
  const count = Math.max(8, Math.ceil(featured.length / 4) * 4);
  const others = BRANCHES.flatMap((branch) =>
    pickVaried(
      rest.filter((product) => product.branch === branch && !product.isFeatured),
      count,
    ),
  );
  const fill = takeTurns(others).slice(0, count - featured.length);
  return takeTurns([...featured, ...fill]);
}

function Masterpieces({ products }: { products: CatalogProduct[] }) {
  const pieces = showcase(products);
  if (pieces.length === 0) return null;
  return (
    <section className="border-b border-line">
      <div className={SECTION}>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 lg:mb-10">
          <h2 className="display text-h2">{ATELIERS.umbrella.collectionTitle}</h2>
          <p className="max-w-md text-muted">{ATELIERS.umbrella.collectionLead}</p>
        </div>
        <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {pieces.map((product) => (
            <li key={product.slug} className="min-w-0">
              <ProductCard product={product} showBranch />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** One telling of how the metal is cut, then which machine does it. */
function Machines() {
  return (
    <section id="masini" className="scroll-mt-16 border-b border-line bg-surface">
      <div className={SECTION}>
        <div className="mb-10 max-w-3xl">
          <h2 className="display text-h2">Trei mașini. Două tehnici. Nicio rază laser.</h2>
          <p className="mt-5 text-lg leading-relaxed text-muted">
            Laserul arde suprafața. Noi lucrăm mecanic: metalul e fie comprimat de un vârf de diamant, fie sculptat de o freză din
            carbură. Diferența se vede în lumină și se simte sub deget.
          </p>
        </div>
        <ProofOfCraft atelier="umbrella" />
        <h3 className="display mt-16 text-3xl">Cine gravează ce</h3>
        <ul className="mt-6 border-t border-line-strong">
          {MACHINE_ORDER.map((key) => {
            const machine = MACHINES[key];
            return (
              <li
                key={key}
                className="grid gap-x-8 gap-y-3 border-b border-line-strong py-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_minmax(0,1fr)] lg:items-baseline"
              >
                <h4 className="grid gap-1">
                  <span className="display text-2xl">{machine.role}</span>
                  <span className="text-sm text-muted">Gravograph {machine.shortLabel}</span>
                </h4>
                <p className="text-muted">{machine.description}</p>
                <p className="flex flex-wrap gap-2 lg:justify-end">
                  {machine.suggestedFor.map((branch) => (
                    <Link
                      key={branch}
                      href={ATELIERS[branch].href}
                      data-branch={branch}
                      className="wordmark rounded-branch border border-line bg-bg px-3.5 py-3 text-sm text-ink transition-colors hover:border-ink"
                    >
                      {ATELIERS[branch].name}
                    </Link>
                  ))}
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function Process() {
  return (
    <section id="proces" className="scroll-mt-16 border-b border-line">
      <div className={SECTION}>
        <h2 className="display max-w-3xl text-h2">Ce se întâmplă după ce comanzi.</h2>
        <ol className="mt-10 grid gap-x-6 sm:grid-cols-2 lg:mt-14 lg:grid-cols-6">
          {WORKFLOW_STEPS.map((step, index) => (
            <li
              key={step.status}
              className="grid grid-cols-[2.25rem_minmax(0,1fr)] content-start gap-x-3 border-t border-metal py-5 lg:grid-cols-1 lg:gap-y-3 lg:pb-0"
            >
              <span aria-hidden="true" className="display text-3xl leading-none text-metal-text">
                {index + 1}
              </span>
              <span className="grid content-start gap-1.5">
                <h3 className="display text-xl leading-tight">{step.customer}</h3>
                <p className="text-sm text-muted">{step.detail}</p>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Payment() {
  const reasons = [
    {
      icon: Ban,
      title: "Fără ramburs",
      body: "O piesă gravată cu numele tău nu mai poate fi vândută altcuiva. Un colet nerevendicat înseamnă metal pierdut.",
    },
    {
      icon: CreditCard,
      title: "Doar card, prin Stripe",
      body: "Plătești securizat cu cardul. Datele cardului nu ajung niciodată la noi.",
    },
    {
      icon: ShieldCheck,
      title: "Producția pornește după plată",
      body: "Comanda intră la rând pe M20 imediat ce plata e confirmată, fără avansuri și fără costuri ulterioare.",
    },
  ];
  return (
    <section id="plata" className="scroll-mt-16 bg-accent text-accent-ink">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:py-20">
        <h2 className="display text-h2 lg:col-span-4">Plată exclusiv cu cardul.</h2>
        <ul className="grid gap-8 sm:grid-cols-3 lg:col-span-8">
          {reasons.map(({ icon: Icon, title, body }) => (
            <li key={title} className="grid grid-cols-[2rem_1fr] content-start gap-x-3 gap-y-2 sm:grid-cols-1 sm:gap-y-3">
              <Icon className="size-6 text-metal max-sm:row-span-2" strokeWidth={1.5} aria-hidden="true" />
              <h3 className="text-base font-semibold">{title}</h3>
              <p className="text-sm opacity-85">{body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// Rendered per request from the cached catalogue, so admin edits show without a rebuild.
export const dynamic = "force-dynamic";

export const metadata: Metadata = pageMetadata({
  title: `${ATELIERS.umbrella.seoTitle} · ${BRAND_NAME}`,
  absoluteTitle: true,
  description: ATELIERS.umbrella.seoDescription,
  path: "/",
  hubImage: true,
});

export default async function HomePage() {
  const products = await getActiveProducts();
  return (
    <>
      <JsonLd data={websiteLd()} />
      <Hero products={products} />
      <Ateliers products={products} />
      <Gifts products={products} />
      <Masterpieces products={products} />
      <Machines />
      <Process />
      <Payment />
    </>
  );
}
