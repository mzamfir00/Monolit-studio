import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowRight,
  Calculator,
  Crosshair,
  Factory,
  Flame,
  Gem,
  Gift,
  Grid3x3,
  Hammer,
  Hourglass,
  Layers,
  PenLine,
  Phone,
  Receipt,
  Shield,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { ProofOfCraft } from "@/components/craft/ProofOfCraft";
import { BranchMark } from "@/components/shell/BranchMark";
import { ATELIERS, type Pillar } from "@/lib/branches";
import { cn } from "@/lib/format";
import type { Branch, CatalogProduct, EngravingMethod } from "@/lib/types";
import { BRANCHES } from "@/lib/types";
import { Crosshairs, PANEL, pad2, toRoman } from "./primitives";

const PILLAR_ICONS: Record<Pillar["icon"], LucideIcon> = {
  shield: Shield,
  layers: Layers,
  phone: Phone,
  gem: Gem,
  sparkles: Sparkles,
  gift: Gift,
  flame: Flame,
  crosshair: Crosshair,
  hourglass: Hourglass,
  calculator: Calculator,
  receipt: Receipt,
  factory: Factory,
  pen: PenLine,
  grid: Grid3x3,
  hammer: Hammer,
};

interface HeadingProps {
  branch: Branch;
  /** Position of the section on the page and how many there are; Bijuterii and Business number their sections. */
  index: number;
  total: number;
  title: ReactNode;
  /** A fact about the section (how many pieces it holds), not a second title. */
  note?: string;
  lead?: ReactNode;
  id?: string;
}

/** Section header, drawn in each atelier's own typographic system. */
export function BranchHeading({ branch, index, total, title, note, lead, id }: HeadingProps) {
  switch (branch) {
    case "pet":
      return (
        <div className="mb-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-4 lg:mb-12">
          <h2 id={id} className="display max-w-2xl text-h2">
            {title}
          </h2>
          {(lead || note) && (
            <div className="grid max-w-md gap-1.5 text-muted">
              {lead && <p>{lead}</p>}
              {note && <p className="font-medium text-metal-text">{note}</p>}
            </div>
          )}
        </div>
      );
    case "jewelry":
      return (
        <div className="mx-auto mb-10 max-w-2xl text-center lg:mb-16">
          <p aria-hidden="true" className="display text-xl italic text-metal-text">
            {toRoman(index)}.
          </p>
          <h2 id={id} className="display mt-3 text-h2">
            {title}
          </h2>
          <span aria-hidden="true" className="mx-auto mt-7 block h-px w-12 bg-accent" />
          {lead && <p className="mt-7 leading-relaxed text-muted">{lead}</p>}
          {note && <p className="mt-2 text-sm text-metal-text">{note}</p>}
        </div>
      );
    case "vault":
      return (
        <div className="mb-8 grid gap-5 lg:mb-10">
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
            <h2 id={id} className="display text-h2">
              {title}
            </h2>
            {(lead || note) && (
              <div className="grid max-w-md gap-1.5">
                {lead && <p className="text-muted">{lead}</p>}
                {note && <p className="font-mono text-sm text-accent">{note}</p>}
              </div>
            )}
          </div>
          <div aria-hidden="true" className="ruler-x" />
        </div>
      );
    case "corporate":
      return (
        <div
          className={cn(
            "grid border-x border-t border-grid",
            lead || note
              ? "md:grid-cols-[7rem_minmax(0,1fr)_minmax(0,24rem)]"
              : "md:grid-cols-[7rem_minmax(0,1fr)] md:[&>h2]:border-r-0",
          )}
        >
          <p className="border-b border-grid px-5 py-3 font-mono text-sm md:border-b-0 md:border-r md:py-5">
            {pad2(index)} / {pad2(total)}
          </p>
          <h2 id={id} className="display px-5 py-5 text-h2 md:border-r md:border-grid md:px-7">
            {title}
          </h2>
          {(lead || note) && (
            <div className="grid content-center gap-1.5 border-t border-grid px-5 py-5 md:border-t-0 md:px-7">
              {lead && <p className="text-muted">{lead}</p>}
              {note && <p className="text-sm font-medium text-accent">{note}</p>}
            </div>
          )}
        </div>
      );
    case "art":
      return (
        <div className="mb-8 grid gap-5 lg:mb-12 lg:grid-cols-12 lg:items-end">
          <div className="grid gap-3 lg:col-span-7">
            <p className="font-display text-xl text-metal-text">Sala {toRoman(index)}.</p>
            <h2 id={id} className="display text-h2">
              {title}
            </h2>
          </div>
          {(lead || note) && (
            <div className="grid max-w-md gap-1.5 leading-relaxed text-muted lg:col-span-5 lg:justify-self-end">
              {lead && <p>{lead}</p>}
              {note && <p className="text-metal-text">{note}</p>}
            </div>
          )}
        </div>
      );
  }
}

/** The atelier's three promises, as stitched cards, hairline columns, HUD modules or grid cells. */
export function BranchPillars({ branch }: { branch: Branch }) {
  const pillars = ATELIERS[branch].pillars;
  switch (branch) {
    case "pet":
      return (
        <section aria-label="Promisiunile atelierului" className="mx-auto max-w-7xl px-4 pb-6 sm:px-6">
          <ul className="grid gap-5 md:grid-cols-3">
            {pillars.map((pillar) => {
              const Icon = PILLAR_ICONS[pillar.icon];
              return (
                <li
                  key={pillar.title}
                  className={cn(
                    PANEL.pet,
                    "grid grid-cols-[3rem_minmax(0,1fr)] content-start gap-x-4 gap-y-2 p-6 md:grid-cols-1 md:gap-4 md:p-8",
                  )}
                >
                  <span className="grid size-12 place-items-center rounded-full bg-accent text-panel max-md:row-span-2">
                    <Icon className="size-5" strokeWidth={1.5} aria-hidden="true" />
                  </span>
                  <h2 className="display text-2xl">{pillar.title}</h2>
                  <p className="leading-relaxed text-muted">{pillar.body}</p>
                </li>
              );
            })}
          </ul>
        </section>
      );
    case "jewelry":
      return (
        <section aria-label="Promisiunile atelierului" className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
          <ul className="grid divide-y-[0.5px] divide-line border-y-[0.5px] border-line md:grid-cols-3 md:divide-x-[0.5px] md:divide-y-0">
            {pillars.map((pillar, index) => (
              <li key={pillar.title} className="grid content-start gap-3 px-8 py-8 text-center md:gap-4 md:py-14">
                <span className="display text-lg italic text-metal-text">{toRoman(index + 1)}.</span>
                <h2 className="display text-2xl">{pillar.title}</h2>
                <p className="mx-auto max-w-xs leading-relaxed text-muted">{pillar.body}</p>
              </li>
            ))}
          </ul>
        </section>
      );
    case "vault":
      return (
        <section aria-label="Promisiunile atelierului" className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
          <ul className="grid gap-5 md:grid-cols-3">
            {pillars.map((pillar) => {
              const Icon = PILLAR_ICONS[pillar.icon];
              return (
                <li key={pillar.title} className="relative grid content-start gap-4 border border-line bg-surface p-6">
                  <Crosshairs className="text-line-strong" />
                  <Icon className="size-6 text-accent" strokeWidth={1.5} aria-hidden="true" />
                  <h2 className="display text-xl">{pillar.title}</h2>
                  <p className="leading-relaxed text-muted">{pillar.body}</p>
                </li>
              );
            })}
          </ul>
        </section>
      );
    case "corporate":
      return (
        <section aria-label="Promisiunile atelierului" className="mx-auto max-w-7xl px-4 sm:px-6">
          <ul className="grid border-l border-grid md:grid-cols-3">
            {pillars.map((pillar, index) => {
              const Icon = PILLAR_ICONS[pillar.icon];
              return (
                <li key={pillar.title} className="grid content-start gap-6 border-b border-r border-grid p-7">
                  <div className="flex items-center justify-between font-mono text-sm">
                    <span>N° {pad2(index + 1)}</span>
                    <Icon className="size-5 text-accent" strokeWidth={1.5} aria-hidden="true" />
                  </div>
                  <h2 className="display text-xl">{pillar.title}</h2>
                  <p className="leading-relaxed text-muted">{pillar.body}</p>
                </li>
              );
            })}
          </ul>
        </section>
      );
    case "art":
      return (
        <section aria-label="Promisiunile atelierului" className="mx-auto max-w-7xl px-4 pt-20 sm:px-6">
          <ul className="grid gap-x-12 gap-y-10 md:grid-cols-3">
            {pillars.map((pillar) => {
              const Icon = PILLAR_ICONS[pillar.icon];
              return (
                <li key={pillar.title} className="grid content-start gap-3 border-t border-line-strong pt-6">
                  <Icon className="size-6 text-metal" strokeWidth={1.4} aria-hidden="true" />
                  <h2 className="display text-[1.7rem]">{pillar.title}</h2>
                  <p className="leading-relaxed text-muted">{pillar.body}</p>
                </li>
              );
            })}
          </ul>
        </section>
      );
  }
}

const CRAFT_BAND: Record<Branch, string> = {
  art: "border-t border-line",
  pet: "bg-surface/60",
  jewelry: "border-y-[0.5px] border-line bg-panel",
  vault: "border-y border-line bg-bg/70",
  corporate: "",
};

export function CraftSection({
  branch,
  products,
  index,
  total,
}: {
  branch: Branch;
  products: CatalogProduct[];
  index: number;
  total: number;
}) {
  const atelier = ATELIERS[branch];
  const methods = [...new Set(products.map((product) => product.engravingMethod))] as EngravingMethod[];
  return (
    <section id="tehnica" className={cn("scroll-mt-16", CRAFT_BAND[branch])}>
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
        <BranchHeading branch={branch} index={index} total={total} title={atelier.craftTitle} lead={atelier.craftLead} />
        <ProofOfCraft atelier={branch} methods={methods} />
        <Link href="/#masini" className="mt-8 flex w-fit items-center gap-2 py-1 font-medium underline-offset-4 hover:underline">
          Povestea celor trei mașini M20
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

/** Cross-links to the sibling ateliers; each card is cut in its own atelier's geometry and theme. */
export function OtherAteliers({ current, index, total }: { current: Branch; index: number; total: number }) {
  return (
    <section id="ateliere" className="scroll-mt-16">
      <div className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:pt-20">
        <BranchHeading branch={current} index={index} total={total} title="Alte ateliere" />
        <div
          className={cn(
            "grid sm:grid-cols-2 lg:grid-cols-4",
            current === "corporate" ? "border-l border-t border-grid" : "gap-3 sm:gap-6",
          )}
        >
          {BRANCHES.filter((branch) => branch !== current).map((branch) => {
            const atelier = ATELIERS[branch];
            const card = (
              <Link
                key={branch}
                href={atelier.href}
                data-branch={branch}
                className={cn(
                  "group relative grid h-full content-between gap-5 p-6 text-ink sm:min-h-64 sm:gap-10 sm:p-7",
                  PANEL[branch],
                )}
              >
                <div className="flex items-start justify-between">
                  <BranchMark atelier={branch} className="size-9 text-metal" />
                  <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </div>
                <div className="grid gap-2.5">
                  <p className="wordmark whitespace-normal text-2xl">{atelier.name}</p>
                  <p className="text-sm text-muted">{atelier.tagline}</p>
                </div>
              </Link>
            );
            // On the Business grid every atelier card sits in a ruled cell, like a sample in a specification binder.
            return current === "corporate" ? (
              <div key={branch} className="border-b border-r border-grid p-3">
                {card}
              </div>
            ) : (
              card
            );
          })}
        </div>
      </div>
    </section>
  );
}
