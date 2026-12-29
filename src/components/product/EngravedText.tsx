import type { Ref } from "react";
import { fitTextSize } from "@/lib/engraving";

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** The two tones of a cut in metal: the shaded groove and the light on its lower edge. */
export interface CutMetal {
  ink: string;
  glow: string;
}

/** Text cut into the engraving area, sized to fit it and centred, as the M20 would place it. */
export function EngravedText({
  box,
  lines,
  metal,
  fontFamily = "var(--b-font-engraving)",
  uppercase = false,
  ref,
}: {
  box: Box;
  lines: string[];
  metal: CutMetal;
  fontFamily?: string;
  uppercase?: boolean;
  ref?: Ref<SVGGElement>;
}) {
  if (lines.length === 0) return null;
  const size = fitTextSize(box, lines);
  const lineHeight = size * 1.3;
  const top = box.y + box.h / 2 - (lineHeight * (lines.length - 1)) / 2;
  const cx = box.x + box.w / 2;
  return (
    <g
      ref={ref}
      textAnchor="middle"
      fontSize={size}
      style={{
        fontFamily,
        fontStretch: "normal",
        fontWeight: 500,
        letterSpacing: "0.06em",
        textTransform: uppercase ? "uppercase" : undefined,
      }}
    >
      {lines.map((line, i) => (
        <g key={i}>
          <text x={cx} y={top + i * lineHeight + size * 0.05} dy="0.35em" fill={metal.glow}>
            {line}
          </text>
          <text x={cx} y={top + i * lineHeight} dy="0.35em" fill={metal.ink}>
            {line}
          </text>
        </g>
      ))}
    </g>
  );
}
