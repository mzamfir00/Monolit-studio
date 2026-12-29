"use client";

import { useRef, useState, type ReactNode } from "react";
import { Ruler, X } from "lucide-react";
import { cn } from "@/lib/format";
import type { Branch, ProductVisualKey } from "@/lib/types";

// "Ghid Vizual de Mărimi": every drawing is in millimetres (SVG viewBox = mm), so proportions between the piece
// and the everyday reference object are exact; only the absolute size depends on the screen.

export interface SizeGuideProduct {
  branch: Branch;
  name: string;
  visual: ProductVisualKey;
  widthMm: number;
  heightMm: number;
}

/** ISO/IEC 7810 ID-1, the size of every bank card. */
const CARD = { width: 85.6, height: 53.98 };
/** Romanian 50 bani coin (BNR): 23.75 mm. */
const COIN_50_BANI = 23.75;

const mm = (value: number) => value.toLocaleString("ro-RO", { maximumFractionDigits: 1 });

function Figure({ caption, children }: { caption: ReactNode; children: ReactNode }) {
  return (
    <figure className="grid gap-3">
      <div className="rounded-branch border border-line bg-bg p-4 text-ink">{children}</div>
      <figcaption className="text-xs leading-relaxed text-muted">{caption}</figcaption>
    </figure>
  );
}

const label = { fontSize: 3.2, fill: "currentColor", fontFamily: "var(--font-sans), sans-serif" } as const;
const hairline = { fill: "none", stroke: "currentColor", strokeWidth: 0.35 } as const;

/** Pet tags of 20 / 28 / 35 mm next to a 50 bani coin, with the size closest to this piece highlighted. */
function PetGuide({ product }: { product: SizeGuideProduct }) {
  const sizes = [
    { size: 20, use: "Pisici și câini mici, sub 8 kg" },
    { size: 28, use: "Câini medii, 8–25 kg" },
    { size: 35, use: "Câini mari, peste 25 kg" },
  ];
  const isTag = product.visual === "hex-tag";
  const closest = isTag
    ? sizes.reduce((best, entry) =>
        Math.abs(entry.size - product.widthMm) < Math.abs(best.size - product.widthMm) ? entry : best,
      )
    : null;
  let x = 4;
  const items = [
    ...sizes.map((entry) => ({ ...entry, coin: false })),
    { size: COIN_50_BANI, use: "Monedă de 50 de bani", coin: true },
  ].map((entry) => {
    const cx = x + entry.size / 2;
    x += entry.size + 8;
    return { ...entry, cx };
  });
  return (
    <div className="grid gap-6">
      <Figure
        caption={`Medalioanele la scară, lângă o monedă de 50 de bani (${mm(COIN_50_BANI)} mm).${
          isTag ? ` Piesa aceasta are ${mm(product.widthMm)} × ${mm(product.heightMm)} mm.` : ""
        }`}
      >
        <svg
          viewBox={`0 0 ${x - 4} 52`}
          className="h-auto w-full"
          role="img"
          aria-label="Medalioane de 20, 28 și 35 mm lângă o monedă de 50 de bani"
        >
          {items.map((entry) => (
            <g
              key={entry.size}
              className={
                entry.coin ? "text-muted" : entry === items.find((item) => item.size === closest?.size) ? "text-metal" : undefined
              }
            >
              <circle
                cx={entry.cx}
                cy={20}
                r={entry.size / 2}
                {...hairline}
                strokeWidth={entry.coin ? 0.35 : 0.6}
                strokeDasharray={entry.coin ? "1.2 1" : undefined}
              />
              {!entry.coin && <circle cx={entry.cx} cy={20 - entry.size / 2 + 2.2} r={0.9} {...hairline} />}
              <text x={entry.cx} y={45} textAnchor="middle" {...label}>
                {entry.coin ? "50 bani" : `${entry.size} mm`}
              </text>
            </g>
          ))}
        </svg>
      </Figure>
      <dl className="grid gap-2 text-sm sm:grid-cols-3">
        {sizes.map((entry) => (
          <div
            key={entry.size}
            className={cn("grid gap-0.5 rounded-branch border border-line p-3", closest?.size === entry.size && "border-ink")}
          >
            <dt className="font-medium">{entry.size} mm</dt>
            <dd className="text-xs text-muted">{entry.use}</dd>
          </div>
        ))}
      </dl>
      <p className="text-sm text-muted">
        Pentru zgardă: măsoară circumferința gâtului cu un metru de croitorie și adaugă două degete (aproximativ 5 cm), ca să nu
        strângă.
      </p>
    </div>
  );
}

/** Chain lengths on a bust silhouette, plus cufflink and ring sizes in millimetres. */
function JewelryGuide({ product }: { product: SizeGuideProduct }) {
  const chains = [
    { cm: 40, y: 47, note: "La baza gâtului" },
    { cm: 45, y: 58, note: "Pe claviculă — cea mai purtată" },
    { cm: 50, y: 70, note: "Sub claviculă" },
    { cm: 60, y: 88, note: "Spre linia bustului" },
  ];
  const rings = [
    [15.9, 50],
    [16.5, 52],
    [17.2, 54],
    [17.8, 56],
    [18.5, 58],
    [19.1, 60],
    [19.7, 62],
  ];
  return (
    <div className="grid gap-6">
      <Figure caption="Lungimea lanțului, purtat pe un bust de mărime medie. Pandantivul coboară cu încă 1–2 cm.">
        <svg viewBox="0 0 160 110" className="h-auto w-full" role="img" aria-label="Lanțuri de 40, 45, 50 și 60 cm pe un bust">
          <path
            d="M66 4 C62 18 63 28 60 34 C48 38 26 42 14 52 C8 60 6 80 6 108 M94 4 C98 18 97 28 100 34 C112 38 134 42 146 52 C152 60 154 80 154 108"
            {...hairline}
            className="text-muted"
          />
          {chains.map((chain) => (
            <g key={chain.cm}>
              <path d={`M60 36 Q80 ${chain.y * 2 - 36} 100 36`} {...hairline} strokeWidth={0.5} className="text-metal" />
              <circle cx={80} cy={chain.y} r={1.1} fill="currentColor" className="text-metal" />
              <text x={104 + (chain.cm - 40) * 0.6} y={chain.y + 1} {...label}>
                {chain.cm} cm
              </text>
            </g>
          ))}
        </svg>
      </Figure>
      <ul className="grid gap-1.5 text-sm sm:grid-cols-2">
        {chains.map((chain) => (
          <li key={chain.cm}>
            <span className="font-medium">{chain.cm} cm</span> <span className="text-muted">— {chain.note}</span>
          </li>
        ))}
      </ul>
      <div className="grid gap-6 sm:grid-cols-2">
        <Figure
          caption={`Butoni de ${mm(product.visual === "cufflinks" ? product.widthMm : 16)} mm lângă un nasture de cămașă obișnuit (11 mm).`}
        >
          <svg viewBox="0 0 50 26" className="h-auto w-full" role="img" aria-label="Buton de manșetă lângă un nasture de cămașă">
            <circle
              cx={15}
              cy={12}
              r={(product.visual === "cufflinks" ? product.widthMm : 16) / 2}
              {...hairline}
              strokeWidth={0.5}
              className="text-metal"
            />
            <circle cx={38} cy={12} r={5.5} {...hairline} className="text-muted" />
            <circle cx={36.6} cy={12} r={0.7} {...hairline} className="text-muted" />
            <circle cx={39.4} cy={12} r={0.7} {...hairline} className="text-muted" />
          </svg>
        </Figure>
        <div className="grid content-start gap-2">
          <p className="text-sm font-medium">Mărimea inelului</p>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-muted">
                <th className="py-1 font-normal">Diametru interior</th>
                <th className="py-1 font-normal">Mărime (RO)</th>
              </tr>
            </thead>
            <tbody>
              {rings.map(([diameter, size]) => (
                <tr key={size} className="border-t border-line">
                  <td className="py-1 tabular-nums">{mm(diameter)} mm</td>
                  <td className="py-1 tabular-nums">{size}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-xs text-muted">
            Măsoară interiorul unui inel care ți se potrivește deja, pe degetul pe care îl vei purta.
          </p>
        </div>
      </div>
    </div>
  );
}

/** The piece's footprint next to a bank card, both to the same scale. */
function CardComparison({ product }: { product: SizeGuideProduct }) {
  const gap = 10;
  const width = CARD.width + gap + product.widthMm + 8;
  const height = Math.max(CARD.height, product.heightMm) + 14;
  const base = height - 10;
  return (
    <div className="grid gap-4">
      <Figure
        caption={`${product.name}: ${mm(product.widthMm)} × ${mm(product.heightMm)} mm, lângă un card bancar (${mm(CARD.width)} × ${mm(CARD.height)} mm).`}
      >
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto max-h-[45vh] w-full"
          role="img"
          aria-label={`${product.name} lângă un card bancar`}
        >
          <g className="text-muted">
            <rect
              x={4}
              y={base - CARD.height}
              width={CARD.width}
              height={CARD.height}
              rx={3.2}
              {...hairline}
              strokeDasharray="1.6 1.2"
            />
            <rect x={11} y={base - CARD.height + 14} width={11} height={8.5} rx={1.4} {...hairline} />
            <text x={4 + CARD.width / 2} y={base + 6} textAnchor="middle" {...label}>
              card bancar
            </text>
          </g>
          <g className="text-metal">
            <rect
              x={4 + CARD.width + gap}
              y={base - product.heightMm}
              width={product.widthMm}
              height={product.heightMm}
              rx={Math.min(product.widthMm, product.heightMm) * 0.08}
              {...hairline}
              strokeWidth={0.6}
            />
            <text x={4 + CARD.width + gap + product.widthMm / 2} y={base + 6} textAnchor="middle" {...label}>
              {mm(product.widthMm)} × {mm(product.heightMm)} mm
            </text>
          </g>
        </svg>
      </Figure>
      <p className="text-sm text-muted">
        Un card bancar are aceeași mărime peste tot, așa că îl poți pune lângă ecran sau pe masă ca să-ți imaginezi piesa în mână,
        în buzunar sau pe birou.
      </p>
    </div>
  );
}

const INTRO: Record<Branch, string> = {
  pet: "Medalioanele noastre, la scară, lângă o monedă de 50 de bani.",
  jewelry: "Lungimi de lanț, butoni și inele, în centimetri și milimetri.",
  vault: "Piesa, la scară, lângă cardul din portofel.",
  corporate: "Piesa, la scară, lângă un card bancar.",
};

/** Trigger + native modal dialog; themed by the atelier around it. */
export function SizeGuideModal({ product, className }: { product: SizeGuideProduct; className?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  // The drawings are only built once someone opens the guide.
  const [opened, setOpened] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpened(true);
          dialog.current?.showModal();
        }}
        className={cn("flex w-fit items-center gap-2 text-sm underline-offset-4 hover:underline", className)}
      >
        <Ruler className="size-4 text-metal" aria-hidden="true" />
        Ghid vizual de mărimi
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="size-guide-title"
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current.close();
        }}
        className="m-auto w-[min(44rem,calc(100vw-2rem))] max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-branch-lg border border-line bg-panel p-0 text-ink backdrop:bg-black/50"
      >
        <div className="grid gap-6 p-5 sm:p-7">
          <header className="flex items-start justify-between gap-4">
            <div className="grid gap-1">
              <p className="eyebrow text-metal-text">Ghid Vizual de Mărimi</p>
              <h2 id="size-guide-title" className="display text-2xl">
                Cât de mare este, de fapt?
              </h2>
              <p className="text-sm text-muted">
                {INTRO[product.branch]} Proporțiile sunt exacte; mărimea pe ecran depinde de dispozitiv.
              </p>
            </div>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              aria-label="Închide ghidul de mărimi"
              className="flex size-10 shrink-0 items-center justify-center rounded-full hover:bg-ink/5"
            >
              <X className="size-5" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </header>
          {opened &&
            (product.branch === "pet" ? (
              <PetGuide product={product} />
            ) : product.branch === "jewelry" ? (
              <JewelryGuide product={product} />
            ) : (
              <CardComparison product={product} />
            ))}
        </div>
      </dialog>
    </>
  );
}
