"use client";

import Image from "next/image";
import { useEffect, useId, useState, type ReactNode } from "react";
import { CRAFT_MEDIA, type CraftMedia, type CraftStep } from "@/lib/craft-media";
import { cn } from "@/lib/format";
import type { Atelier } from "@/lib/types";
import { ENGRAVING_METHODS } from "@/lib/workshop";

// "Dovada meșteșugului": the three things a laser shop cannot show — a diamond tip dragged through metal, the M20
// spindle milling a real channel, and the ultrasonic bath. Animated line drawings (SVG + SMIL, so the tool follows
// the exact groove it cuts) until real footage is configured in src/lib/craft-media.ts. With reduced motion the
// drawings show their finished state.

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

/** Diamond drag: the tip rides the groove it is drawing; the cut line is bright, not burnt. */
/** useId() output contains characters that are awkward inside url(#…) references. */
const useSvgId = () => useId().replace(/[^a-zA-Z0-9-]/g, "");

function DiamondDrag({ still }: { still: boolean }) {
  const id = useSvgId();
  const groove = "M42 104 C54 82 70 80 78 96 S96 114 108 96 S126 78 138 96 S158 114 170 94 L198 94";
  return (
    <svg
      viewBox="0 0 240 150"
      className="h-auto w-full"
      role="img"
      aria-label="Vârf de diamant care trage o linie lucioasă în alamă"
    >
      <rect x="18" y="72" width="204" height="54" rx="4" fill="currentColor" opacity="0.06" />
      <rect x="18" y="72" width="204" height="54" rx="4" {...line} strokeWidth="0.8" opacity="0.45" />
      <path id={`${id}-groove`} d={groove} {...line} strokeWidth="1" opacity="0.12" />
      <path d={groove} pathLength={1} {...line} strokeWidth="1.6" strokeDasharray="1 1" className="text-metal">
        {!still && (
          <animate attributeName="stroke-dashoffset" values="1;0;0" keyTimes="0;0.8;1" dur={CYCLE} repeatCount="indefinite" />
        )}
      </path>
      <g transform={still ? "translate(198 94)" : undefined}>
        {!still && (
          <animateMotion dur={CYCLE} repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;0.8;1" calcMode="linear">
            <mpath href={`#${id}-groove`} />
          </animateMotion>
        )}
        {/* Holder and the diamond tip, drawn with the tip at the origin. */}
        <path d="M-6 -58 h12 v30 l-4 14 h-4 l-4 -14 Z" {...line} strokeWidth="0.9" fill="currentColor" fillOpacity="0.08" />
        <path d="M-2 -14 L0 0 L2 -14 Z" fill="currentColor" className="text-metal" />
        <circle r="3.2" {...line} strokeWidth="0.6" className="text-metal" opacity="0.6">
          {!still && <animate attributeName="r" values="2;4.2;2" dur="0.6s" repeatCount="indefinite" />}
        </circle>
      </g>
      <text x="22" y="140" fontSize="7" fill="currentColor" opacity="0.6" fontFamily="var(--font-mono), monospace">
        DIAMANT · {ENGRAVING_METHODS.DIAMOND_DRAG.depthNote}
      </text>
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
      <rect x="18" y="96" width="204" height="34" rx="3" fill="currentColor" opacity="0.06" />
      <rect x="18" y="96" width="204" height="34" rx="3" {...line} strokeWidth="0.8" opacity="0.45" />
      <rect x="40" y="96" width={still ? 150 : 0} height="5" fill="currentColor" className="text-metal" opacity="0.85">
        {!still && <animate attributeName="width" values="0;150;150" keyTimes="0;0.8;1" dur={CYCLE} repeatCount="indefinite" />}
      </rect>
      <g transform={still ? "translate(150 0)" : undefined}>
        {!still && <animateTransform attributeName="transform" type="translate" {...travel} />}
        {/* Spindle head, collet and carbide cutter. */}
        <rect x="28" y="18" width="24" height="42" rx="3" {...line} strokeWidth="0.9" fill="currentColor" fillOpacity="0.08" />
        <path d="M32 60 h16 l-3 12 h-10 Z" {...line} strokeWidth="0.9" />
        <path d="M38.5 72 h3 v22 h-3 Z" fill="currentColor" className="text-metal" />
        <g className="text-metal">
          {[0, 1, 2].map((flute) => (
            <path key={flute} d="M38.5 76 L41.5 80" {...line} strokeWidth="0.7" transform={`translate(0 ${flute * 6})`}>
              {!still && (
                <animateTransform
                  attributeName="transform"
                  type="translate"
                  values={`0 ${flute * 6};0 ${flute * 6 + 6}`}
                  dur="0.25s"
                  repeatCount="indefinite"
                />
              )}
            </path>
          ))}
        </g>
        {!still &&
          chips.map((chip) => (
            <path key={chip.begin} d="M40 96 l2 -1.5 l1 2 Z" fill="currentColor" className="text-metal">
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
        <path d="M24 30 h-6 M24 40 h-8" {...line} strokeWidth="0.6" opacity="0.5" />
      </g>
      <text x="22" y="144" fontSize="7" fill="currentColor" opacity="0.6" fontFamily="var(--font-mono), monospace">
        FREZARE · {ENGRAVING_METHODS.ROTARY_MILLING.depthNote}
      </text>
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
        <path
          d="M108 78 h24 l6 10 l-6 10 h-24 l-6 -10 Z"
          {...line}
          strokeWidth="1"
          fill="currentColor"
          fillOpacity="0.08"
          className="text-metal"
        />
        <path d="M112 88 h16" {...line} strokeWidth="0.8" className="text-metal" />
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
      <text x="22" y="144" fontSize="7" fill="currentColor" opacity="0.6" fontFamily="var(--font-mono), monospace">
        ULTRASUNETE · CANALE CURATE, FĂRĂ ABRAZIV
      </text>
    </svg>
  );
}

const STEPS: Array<{ key: CraftStep; title: string; body: string; Art: (props: { still: boolean }) => ReactNode }> = [
  {
    key: "diamond",
    title: "Vârf de diamant, tras prin metal",
    body: "Diamantul comprimă metalul sub presiune calibrată, fără să-l ardă. Linia rămâne lucioasă și prinde lumina — laserul lasă în schimb o urmă mată, arsă.",
    Art: DiamondDrag,
  },
  {
    key: "spindle",
    title: "Freza Gravograph M20, în metal masiv",
    body: "Axul coboară o freză din carbură care sculptează un canal real. Gravura se simte sub deget și nu se șterge, oricât de des porți piesa.",
    Art: Spindle,
  },
  {
    key: "ultrasonic",
    title: "Baie cu ultrasunete, apoi lustruire",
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

const NUMBER: Record<Atelier, (index: number) => string> = {
  umbrella: (index) => `0${index + 1}`,
  pet: (index) => `${index + 1}`,
  jewelry: (index) => ["I", "II", "III"][index],
  vault: (index) => `// 0${index + 1}`,
  corporate: (index) => `N° 0${index + 1}`,
  art: (index) => `Sala ${["I", "II", "III"][index]}`,
};

/** The three proof-of-craft panels, framed in the atelier's own geometry. */
export function ProofOfCraft({
  atelier,
  heading,
  stepLevel = "h3",
}: {
  atelier: Atelier;
  heading?: ReactNode;
  /** Heading level of the three steps (h4 when the section heading above them is an h3). */
  stepLevel?: "h3" | "h4";
}) {
  const still = useReducedMotion();
  const StepHeading = stepLevel;
  return (
    <div className="grid gap-8">
      {heading}
      <ol className={cn("grid md:grid-cols-3", atelier === "corporate" ? "border-l border-t border-grid" : "gap-6")}>
        {STEPS.map(({ key, title, body, Art }, index) => {
          const media = CRAFT_MEDIA[key];
          return (
            <li key={key} className={cn("relative grid content-start gap-4 overflow-hidden p-5 sm:p-6", FRAME[atelier])}>
              <div className={cn("text-muted", atelier === "vault" && "text-ink/70")}>
                {media ? <Media media={media} /> : <Art still={still} />}
              </div>
              <div className="grid gap-2">
                <p
                  className={cn(
                    "text-metal-text",
                    atelier === "vault" || atelier === "corporate" ? "font-mono text-[11px] uppercase" : "eyebrow",
                  )}
                >
                  {NUMBER[atelier](index)}
                </p>
                <StepHeading className="display text-xl">{title}</StepHeading>
                <p className="text-sm leading-relaxed text-muted">{body}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
