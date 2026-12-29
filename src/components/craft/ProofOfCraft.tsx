"use client";

import Image from "next/image";
import { useEffect, useId, useState, type ReactNode } from "react";
import { CRAFT_MEDIA, type CraftMedia, type CraftStep } from "@/lib/craft-media";
import { cn } from "@/lib/format";
import type { Atelier, EngravingMethod } from "@/lib/types";
import { ENGRAVING_METHODS } from "@/lib/workshop";

// "Dovada meșteșugului": the three things a laser shop cannot show — a diamond tip dragged through metal, the M20
// spindle milling a real channel, and the ultrasonic bath. Animated drawings (SVG + SMIL, so the tool follows the
// exact groove it cuts) in the same metals as the products, until real footage is configured in
// src/lib/craft-media.ts. With reduced motion the drawings show their finished state.

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(query.matches);
    const update = () => setReduced(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return reduced;
}

const line = { fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" } as const;
const CYCLE = "5s";

/** useId() output contains characters that are awkward inside url(#…) references. */
const useSvgId = () => useId().replace(/[^a-zA-Z0-9-]/g, "");

const BRASS = { fill: "url(#mg-brass)", stroke: "#6e5024", strokeWidth: 0.8 } as const;
const STEEL = { fill: "url(#mg-steel)", stroke: "#5f656c", strokeWidth: 0.7 } as const;

/** Diamond drag: the tip rides the groove it is drawing; the cut line is bright, not burnt. */
function DiamondDrag({ still }: { still: boolean }) {
  const id = useSvgId();
  const groove = "M42 108 C54 86 70 84 78 100 S96 118 108 100 S126 82 138 100 S158 118 170 98 L198 98";
  const cut = still ? null : (
    <animate attributeName="stroke-dashoffset" values="1;0;0" keyTimes="0;0.8;1" dur={CYCLE} repeatCount="indefinite" />
  );
  return (
    <svg
      viewBox="0 0 240 150"
      className="h-auto w-full"
      role="img"
      aria-label="Vârf de diamant care trage o linie lucioasă în alamă"
    >
      <rect x="14" y="74" width="212" height="62" rx="3" {...BRASS} />
      <path d="M15 75.5 H225" stroke="#fff8e6" strokeOpacity="0.7" strokeWidth="0.8" />
      <path id={`${id}-groove`} d={groove} {...line} stroke="#4f3814" strokeWidth="1" opacity="0.18" />
      <path d={groove} pathLength={1} {...line} stroke="#4f3814" strokeWidth="2.4" strokeDasharray="1 1">
        {cut}
      </path>
      <path
        d={groove}
        pathLength={1}
        {...line}
        stroke="#fff6d8"
        strokeWidth="1.1"
        strokeDasharray="1 1"
        transform="translate(0 0.9)"
      >
        {cut}
      </path>
      <g transform={still ? "translate(198 98)" : undefined}>
        {!still && (
          <animateMotion dur={CYCLE} repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;0.8;1" calcMode="linear">
            <mpath href={`#${id}-groove`} />
          </animateMotion>
        )}
        {/* Holder and the diamond tip, drawn with the tip at the origin. */}
        <rect x="-7" y="-92" width="14" height="66" rx="1.5" {...STEEL} />
        <path d="M-6 -26 h12 l-1 6 h-10 Z" {...BRASS} />
        <path d="M-5 -20 L0 0 L5 -20 Z" fill="#eaf4fb" stroke="#8fa4b3" strokeWidth="0.7" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

/** Rotary milling: the spindle travels while its cutter spins and throws chips; the channel deepens behind it. */
function Spindle({ still }: { still: boolean }) {
  const travel = { values: "0 0;150 0;150 0", keyTimes: "0;0.8;1", dur: CYCLE, repeatCount: "indefinite" } as const;
  const chips = [
    { dx: -16, dy: -14, begin: "0s" },
    { dx: 14, dy: -18, begin: "0.15s" },
    { dx: -10, dy: -22, begin: "0.3s" },
    { dx: 18, dy: -10, begin: "0.45s" },
  ];
  return (
    <svg viewBox="0 0 240 150" className="h-auto w-full" role="img" aria-label="Axul Gravograph M20 frezează un canal în metal">
      <rect x="14" y="94" width="212" height="42" rx="3" {...BRASS} />
      <path d="M15 95.5 H225" stroke="#fff8e6" strokeOpacity="0.7" strokeWidth="0.8" />
      <rect x="38" y="93.6" width={still ? 154 : 0} height="9" fill="#4f3814" opacity="0.82">
        {!still && <animate attributeName="width" values="0;154;154" keyTimes="0;0.8;1" dur={CYCLE} repeatCount="indefinite" />}
      </rect>
      <g transform={still ? "translate(150 0)" : undefined}>
        {!still && <animateTransform attributeName="transform" type="translate" {...travel} />}
        {/* Spindle head, collet and carbide cutter. */}
        <rect x="24" y="6" width="32" height="48" rx="3" {...STEEL} />
        <path d="M24 18 h32 M24 23 h32" stroke="#5f656c" strokeWidth="0.7" />
        <path d="M30 54 h20 l-4 14 h-12 Z" {...STEEL} />
        <path d="M37 68 h6 v34 h-6 Z" fill="#8e959c" stroke="#5b6168" strokeWidth="0.5" />
        {[0, 1, 2, 3].map((flute) => (
          <path
            key={flute}
            d="M37 74 L43 70"
            {...line}
            stroke="#4a5057"
            strokeWidth="1.1"
            transform={`translate(0 ${flute * 7})`}
          >
            {!still && (
              <animateTransform
                attributeName="transform"
                type="translate"
                values={`0 ${flute * 7};0 ${flute * 7 + 7}`}
                dur="0.25s"
                repeatCount="indefinite"
              />
            )}
          </path>
        ))}
        {!still &&
          chips.map((chip) => (
            <path key={chip.begin} d="M40 94 q2 -4 5 -2" {...line} stroke="#c9a25c" strokeWidth="1.5">
              <animateTransform
                attributeName="transform"
                type="translate"
                values={`0 0;${chip.dx} ${chip.dy}`}
                dur="0.6s"
                begin={chip.begin}
                repeatCount="indefinite"
              />
              <animate attributeName="opacity" values="1;0" dur="0.6s" begin={chip.begin} repeatCount="indefinite" />
            </path>
          ))}
      </g>
    </svg>
  );
}

/** Ultrasonic bath: the piece hangs in the liquid, bubbles rise, the transducers pulse. */
function Ultrasonic({ still }: { still: boolean }) {
  const id = useSvgId();
  const bubbles = [
    { x: 70, r: 1.6, dur: "2.4s", begin: "0s" },
    { x: 92, r: 1.1, dur: "1.9s", begin: "0.6s" },
    { x: 118, r: 2, dur: "2.8s", begin: "0.3s" },
    { x: 150, r: 1.3, dur: "2.1s", begin: "1s" },
    { x: 170, r: 1.7, dur: "2.6s", begin: "0.2s" },
    { x: 104, r: 0.9, dur: "1.7s", begin: "1.3s" },
  ];
  return (
    <svg
      viewBox="0 0 240 150"
      className="h-auto w-full"
      role="img"
      aria-label="Piesă în baia cu ultrasunete, cu bule care se ridică"
    >
      <defs>
        <clipPath id={`${id}-tank`}>
          <path d="M44 52 V122 Q44 130 52 130 H188 Q196 130 196 122 V52 Z" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}-tank)`}>
        <g>
          {!still && (
            <animateTransform attributeName="transform" type="translate" values="0 0;-40 0" dur="3s" repeatCount="indefinite" />
          )}
          <path
            d="M24 66 q10 -5 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 V140 H24 Z"
            fill="currentColor"
            opacity="0.09"
          />
          <path
            d="M24 66 q10 -5 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0"
            {...line}
            strokeWidth="0.7"
            opacity="0.5"
          />
        </g>
        {bubbles.map((bubble) => (
          <circle
            key={bubble.begin + bubble.x}
            cx={bubble.x}
            cy={still ? 96 : 126}
            r={bubble.r}
            {...line}
            strokeWidth="0.6"
            className="text-metal"
          >
            {!still && (
              <>
                <animate attributeName="cy" values="126;70" dur={bubble.dur} begin={bubble.begin} repeatCount="indefinite" />
                <animate
                  attributeName="opacity"
                  values="0;0.9;0"
                  dur={bubble.dur}
                  begin={bubble.begin}
                  repeatCount="indefinite"
                />
              </>
            )}
          </circle>
        ))}
      </g>
      <path d="M44 40 V122 Q44 130 52 130 H188 Q196 130 196 122 V40" {...line} strokeWidth="0.9" opacity="0.6" />
      {/* Basket hook and an engraved tag hanging in the liquid. */}
      <g>
        {!still && (
          <animateTransform
            attributeName="transform"
            type="translate"
            values="0 0;0 1.6;0 0"
            dur="0.9s"
            repeatCount="indefinite"
          />
        )}
        <path d="M120 12 V70" {...line} strokeWidth="0.8" opacity="0.6" />
        <circle cx="120" cy="74" r="4" {...line} strokeWidth="0.8" />
        <path d="M104 78 h32 l9 14 l-9 14 h-32 l-9 -14 Z" {...BRASS} strokeLinejoin="round" />
        <path d="M107 92 h26 M112 97 h16" {...line} stroke="#4f3814" strokeWidth="1.6" />
      </g>
      {[0, 1, 2].map((ring) => (
        <g key={ring} opacity="0.5">
          <path d={`M${36 - ring * 5} 84 q-4 12 0 24`} {...line} strokeWidth="0.6">
            {!still && (
              <animate attributeName="opacity" values="0;1;0" dur="1.2s" begin={`${ring * 0.2}s`} repeatCount="indefinite" />
            )}
          </path>
          <path d={`M${204 + ring * 5} 84 q4 12 0 24`} {...line} strokeWidth="0.6">
            {!still && (
              <animate attributeName="opacity" values="0;1;0" dur="1.2s" begin={`${ring * 0.2}s`} repeatCount="indefinite" />
            )}
          </path>
        </g>
      ))}
    </svg>
  );
}

interface Step {
  key: CraftStep;
  /** Technique this step stands for; the bath follows both. */
  method?: EngravingMethod;
  title: string;
  note: string;
  body: string;
  Art: (props: { still: boolean }) => ReactNode;
}

const STEPS: Step[] = [
  {
    key: "diamond",
    method: "DIAMOND_DRAG",
    title: "Vârf de diamant",
    note: ENGRAVING_METHODS.DIAMOND_DRAG.depthNote,
    body: "Diamantul comprimă metalul sub presiune calibrată, fără să îl ardă. Linia rămâne lucioasă și prinde lumina. Laserul lasă o urmă mată, arsă.",
    Art: DiamondDrag,
  },
  {
    key: "spindle",
    method: "ROTARY_MILLING",
    title: "Freză rotativă",
    note: ENGRAVING_METHODS.ROTARY_MILLING.depthNote,
    body: "O freză din carbură sculptează un canal real în metal. Gravura se simte sub deget și nu se șterge, oricât de des porți piesa.",
    Art: Spindle,
  },
  {
    key: "ultrasonic",
    title: "Baie cu ultrasunete",
    note: "canale curate, fără abraziv",
    body: "Undele scot din fiecare canal așchiile microscopice și uleiul de prelucrare. Abia apoi piesa este lustruită și verificată literă cu literă.",
    Art: Ultrasonic,
  },
];

function Media({ media }: { media: CraftMedia }) {
  if (media.type === "image") {
    return (
      <div className="relative aspect-[8/5] overflow-hidden">
        <Image
          src={media.src}
          alt={media.alt}
          fill
          sizes="(min-width: 1024px) 30vw, (min-width: 768px) 45vw, 100vw"
          className="object-cover"
        />
      </div>
    );
  }
  return (
    <video
      className="aspect-[8/5] w-full object-cover"
      src={media.src}
      poster={media.poster}
      aria-label={media.alt}
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
    />
  );
}

const FRAME: Record<Atelier, string> = {
  umbrella: "rounded-branch-lg border border-line bg-surface",
  pet: "stitch rounded-3xl border border-accent/15 bg-panel",
  jewelry: "border-[0.5px] border-line bg-panel",
  vault: "corner-brackets border border-line bg-surface",
  corporate: "border-b border-r border-grid bg-panel",
  art: "moulding bg-panel",
};

/**
 * How a piece is engraved and finished, framed in the atelier's own geometry. `methods` leaves out a technique the
 * atelier does not use.
 */
export function ProofOfCraft({
  atelier,
  methods,
  stepLevel: StepHeading = "h3",
}: {
  atelier: Atelier;
  methods?: EngravingMethod[];
  stepLevel?: "h3" | "h4";
}) {
  const still = useReducedMotion();
  const steps = STEPS.filter(({ method }) => !method || !methods || methods.includes(method));
  return (
    <ul
      className={cn(
        "grid",
        steps.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2",
        atelier === "corporate" ? "border-l border-t border-grid" : "gap-4 md:gap-6",
      )}
    >
      {steps.map(({ key, title, note, body, Art }) => {
        const media = CRAFT_MEDIA[key];
        return (
          <li
            key={key}
            className={cn(
              // Phones read the steps as a list: a small drawing beside its text.
              "relative grid grid-cols-[6.5rem_minmax(0,1fr)] content-start items-start gap-4 overflow-hidden p-4 sm:grid-cols-[12rem_minmax(0,1fr)] sm:p-6 md:grid-cols-1 md:gap-5",
              FRAME[atelier],
            )}
          >
            <div className={cn("text-muted", atelier === "vault" && "text-ink/70")}>
              {media ? <Media media={media} /> : <Art still={still} />}
            </div>
            <div className="grid gap-1.5">
              <StepHeading className="display text-xl md:text-2xl">{title}</StepHeading>
              <p className="text-sm font-medium text-metal-text">{note}</p>
              <p className="text-sm leading-relaxed text-muted">{body}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
