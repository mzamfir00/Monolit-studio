// Real workshop photos and clips for the "Dovada meșteșugului" section. Until they exist, each step shows its
// animated drawing. To use real media: put the files in public/atelier/ and fill in the entries below, e.g.
//   diamond: { type: "video", src: "/atelier/diamant.mp4", poster: "/atelier/diamant.jpg", alt: "…" }
// Images are served through next/image (resized, WebP/AVIF); keep clips short, muted and under ~4 MB.

export type CraftStep = "diamond" | "spindle" | "ultrasonic";

export type CraftMedia =
  { type: "image"; src: string; alt: string } | { type: "video"; src: string; poster?: string; alt: string };

export const CRAFT_MEDIA: Record<CraftStep, CraftMedia | null> = {
  diamond: null,
  spindle: null,
  ultrasonic: null,
};
