"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { EngravedText, type Box, type CutMetal } from "@/components/product/EngravedText";
import { charCount, sanitizeLine } from "@/lib/engraving";
import { cn } from "@/lib/format";
import { carryName } from "@/lib/started-name";

export interface EngraverPiece {
  slug: string;
  href: string;
  /** Short noun for the picker ("Medalion"). */
  label: string;
  /** Button text ("Continuă cu medalionul"). */
  cta: string;
  price: string;
  maxChars: number;
  /** Text shown until the visitor types. */
  sample: string[];
  box: Box;
  metal: CutMetal;
  fontFamily: string;
  uppercase?: boolean;
  /** Server-rendered drawing of the blank, without text. */
  blank: ReactNode;
}

const MAX_CHARS = 14;
const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** The diamond tool, drawn with its tip at the origin and leaning away from the text it has just cut. */
function Stylus() {
  return (
    <g transform="rotate(24)">
      <path d="M-6.5 -22 L0 0 L6.5 -22 Z" fill="#eaf4fb" stroke="#8fa4b3" strokeWidth="0.8" strokeLinejoin="round" />
      <path d="M-2.4 -22 L0 0 L2.4 -22" fill="none" stroke="#b8cad6" strokeWidth="0.7" />
      <path d="M-8 -40 h16 v14 l-1.5 4 h-13 l-1.5 -4 Z" fill="url(#mg-brass)" stroke="#6e5024" strokeWidth="0.7" />
      <rect x="-7" y="-128" width="14" height="88" rx="1.5" fill="url(#mg-steel)" stroke="#5f656c" strokeWidth="0.7" />
      <path d="M-7 -52 h14 M-7 -58 h14 M-7 -64 h14" stroke="#5f656c" strokeWidth="0.8" />
    </g>
  );
}

/**
 * The home page's opening: the visitor types a name and the diamond tool cuts it into a real product from the
 * catalogue. The blanks are drawn on the server; only the text and the tool live in the browser.
 */
export function HeroEngraver({
  pieces,
  intro,
  backdrop,
}: {
  pieces: EngraverPiece[];
  /** Headline and lead, above the stage on phones and beside it on wide screens. */
  intro: ReactNode;
  /** Ornament behind the piece. */
  backdrop: ReactNode;
}) {
  const [name, setName] = useState("");
  const [selected, setSelected] = useState(pieces[0].slug);
  const [writing, setWriting] = useState(false);
  const [tip, setTip] = useState<{ x: number; y: number } | null>(null);
  const text = useRef<SVGGElement>(null);
  const piece = pieces.find(({ slug }) => slug === selected) ?? pieces[0];
  const engraved = sanitizeLine(name, piece.maxChars).trim();
  const shortened = charCount(name.trim()) > piece.maxChars;
  const lines = engraved ? [engraved] : piece.sample;

  // The tool waits at the end of the last letter; web fonts change where that is.
  useIsomorphicLayoutEffect(() => {
    const measure = () => {
      const last = text.current?.lastElementChild as SVGGElement | null;
      if (!last) return;
      const bounds = last.getBBox();
      setTip({ x: bounds.x + bounds.width + 3, y: bounds.y + bounds.height * 0.72 });
    };
    measure();
    document.fonts?.addEventListener("loadingdone", measure);
    return () => document.fonts?.removeEventListener("loadingdone", measure);
  }, [engraved, selected]);

  return (
    <div className="mx-auto grid max-w-7xl gap-x-12 gap-y-6 px-4 pb-14 pt-10 sm:px-6 lg:grid-cols-12 lg:grid-rows-[1fr_auto_auto_1fr] lg:gap-y-7 lg:pb-12 lg:pt-8">
      <div className="lg:col-span-6 lg:row-start-2">{intro}</div>

      <div className="relative mx-auto aspect-square w-full max-w-[19rem] sm:max-w-md lg:col-span-6 lg:col-start-7 lg:row-span-4 lg:row-start-1 lg:max-w-[36rem] lg:self-center">
        {backdrop}
        <div className="absolute inset-[8%]">
          {pieces.map((option) => (
            <div key={option.slug} hidden={option.slug !== piece.slug} className="absolute inset-0">
              {option.blank}
            </div>
          ))}
          <svg viewBox="0 0 400 400" aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
            <EngravedText
              ref={text}
              box={piece.box}
              lines={lines}
              metal={piece.metal}
              fontFamily={piece.fontFamily}
              uppercase={piece.uppercase}
            />
            {tip && (
              <g
                style={{ transform: `translate(${tip.x}px, ${tip.y - (writing ? 0 : 20)}px)` }}
                className="transition-transform duration-200 ease-out"
              >
                <Stylus />
              </g>
            )}
          </svg>
        </div>
      </div>

      <div className="grid gap-6 lg:col-span-6 lg:row-start-3 lg:gap-5">
        <div className="grid gap-2">
          <label htmlFor="hero-nume" className="font-medium">
            Scrie un nume și vezi-l gravat
          </label>
          <input
            id="hero-nume"
            type="text"
            value={name}
            maxLength={MAX_CHARS}
            placeholder="ex. Bruno"
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="done"
            aria-describedby="hero-nume-nota"
            onFocus={() => setWriting(true)}
            onBlur={() => setWriting(false)}
            onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()}
            onChange={(event) => setName(sanitizeLine(event.target.value, MAX_CHARS))}
            className="display h-14 w-full border-b-2 border-metal bg-transparent text-4xl text-ink outline-none transition-colors placeholder:text-ink/35 focus:border-accent focus-visible:outline-none"
          />
          <p id="hero-nume-nota" aria-live="polite" className={cn("text-sm text-muted", !shortened && "sr-only")}>
            {shortened
              ? `Pe această piesă încap ${piece.maxChars} caractere pe rând.`
              : "Numele apare pe piesa aleasă, în litera cu care o gravăm."}
          </p>
        </div>

        <fieldset className="min-w-0">
          <legend className="sr-only">Alege piesa pe care vezi numele</legend>
          <div className="grid max-w-md grid-cols-4 lg:max-w-sm gap-2 sm:gap-3">
            {pieces.map((option) => (
              <label
                key={option.slug}
                className="group grid cursor-pointer gap-1.5 text-center text-sm text-muted has-checked:text-ink"
              >
                <input
                  type="radio"
                  name="hero-piesa"
                  value={option.slug}
                  checked={option.slug === piece.slug}
                  onChange={() => setSelected(option.slug)}
                  className="peer sr-only"
                />
                <span className="block aspect-square rounded-branch-lg border border-line bg-bg p-1 transition-colors group-hover:border-line-strong peer-checked:border-accent peer-checked:ring-1 peer-checked:ring-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent">
                  {option.blank}
                </span>
                {option.label}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link href={piece.href} onClick={() => carryName(piece.slug, engraved)} className="btn btn-primary">
            {piece.cta}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          <p className="text-muted">
            <span className="font-semibold text-ink">{piece.price}</span>, gravura pe față inclusă
          </p>
        </div>
      </div>
    </div>
  );
}
