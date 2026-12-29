import { Cinzel, EB_Garamond, Great_Vibes, Montserrat } from "next/font/google";
import localFont from "next/font/local";

// Every family is exposed as a CSS variable on <html>, so any element can opt into any atelier's typography
// through `data-branch`. The atelier faces are trimmed files (scripts/fetch-fonts.mjs): only the weights and axis
// values the design uses, and only the letters Romanian copy needs. Nothing is preloaded: the root layout is
// shared, so a preload would push one atelier's fonts, at top priority, onto pages that never show them. Text
// paints at once in a metric-matched fallback and swaps.

const cormorant = localFont({
  src: [
    { path: "../../assets/fonts/cormorant-garamond-500.woff2", weight: "500", style: "normal" },
    { path: "../../assets/fonts/cormorant-garamond-italic-500.woff2", weight: "500", style: "italic" },
  ],
  variable: "--font-cormorant",
  adjustFontFallback: "Times New Roman",
  display: "swap",
  preload: false,
});

const jakarta = localFont({
  src: "../../assets/fonts/plus-jakarta-sans.woff2",
  weight: "400 700",
  variable: "--font-jakarta",
  display: "swap",
  preload: false,
});

const fraunces = localFont({
  src: [
    { path: "../../assets/fonts/fraunces-400.woff2", weight: "400", style: "normal" },
    { path: "../../assets/fonts/fraunces-italic-400.woff2", weight: "400", style: "italic" },
    { path: "../../assets/fonts/fraunces-wordmark-italic-500.woff2", weight: "500", style: "italic" },
  ],
  variable: "--font-fraunces",
  adjustFontFallback: "Times New Roman",
  display: "swap",
  preload: false,
});

const bodoni = localFont({
  src: [
    { path: "../../assets/fonts/bodoni-moda-400.woff2", weight: "400", style: "normal" },
    { path: "../../assets/fonts/bodoni-moda-italic-400.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-bodoni",
  adjustFontFallback: "Times New Roman",
  display: "swap",
  preload: false,
});

const inter = localFont({
  src: "../../assets/fonts/inter.woff2",
  weight: "400 700",
  variable: "--font-inter",
  display: "swap",
  preload: false,
});

const spaceGrotesk = localFont({
  src: "../../assets/fonts/space-grotesk.woff2",
  weight: "400 700",
  variable: "--font-space-grotesk",
  display: "swap",
  preload: false,
});

const jetbrains = localFont({
  src: "../../assets/fonts/jetbrains-mono.woff2",
  weight: "400 700",
  variable: "--font-jetbrains",
  display: "swap",
  preload: false,
});

const archivo = localFont({
  src: "../../assets/fonts/archivo.woff2",
  weight: "400 700",
  variable: "--font-archivo",
  display: "swap",
  preload: false,
});

/** Archivo at 125 % width, bold: the Bespoke headlines and wordmark. */
const archivoExpanded = localFont({
  src: "../../assets/fonts/archivo-expanded-700.woff2",
  weight: "700",
  variable: "--font-archivo-expanded",
  display: "swap",
  preload: false,
});

const plexMono = localFont({
  src: [
    { path: "../../assets/fonts/ibm-plex-mono-400.woff2", weight: "400", style: "normal" },
    { path: "../../assets/fonts/ibm-plex-mono-500.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-plex-mono",
  display: "swap",
  preload: false,
});

/** Maison Burin: Roman inscription capitals for the titles, a plain grotesque for the museum labels. */
const forum = localFont({
  src: "../../assets/fonts/forum-400.woff2",
  weight: "400",
  variable: "--font-forum",
  adjustFontFallback: "Times New Roman",
  display: "swap",
  preload: false,
});

const hankenGrotesk = localFont({
  src: "../../assets/fonts/hanken-grotesk.woff2",
  weight: "400 700",
  variable: "--font-hanken",
  display: "swap",
  preload: false,
});

// Engraving typefaces offered in the configurator (see ENGRAVING_FONTS in src/lib/engraving.ts). Customers type
// any name into these, so they keep the full latin-ext set (downloaded only when such a letter is used). One
// weight: the 500 the preview draws engraved text in.

const ebGaramond = EB_Garamond({
  subsets: ["latin", "latin-ext"],
  weight: "500",
  variable: "--font-eb-garamond",
  display: "swap",
  preload: false,
});

const greatVibes = Great_Vibes({
  subsets: ["latin", "latin-ext"],
  weight: "400",
  variable: "--font-great-vibes",
  display: "swap",
  preload: false,
});

const montserrat = Montserrat({
  subsets: ["latin", "latin-ext"],
  weight: "500",
  variable: "--font-montserrat",
  display: "swap",
  preload: false,
});

const cinzel = Cinzel({
  subsets: ["latin", "latin-ext"],
  weight: "500",
  variable: "--font-cinzel",
  display: "swap",
  preload: false,
});

export const fontVariables = [
  cormorant,
  jakarta,
  fraunces,
  bodoni,
  inter,
  spaceGrotesk,
  jetbrains,
  archivo,
  archivoExpanded,
  plexMono,
  forum,
  hankenGrotesk,
  ebGaramond,
  greatVibes,
  montserrat,
  cinzel,
]
  .map((font) => font.variable)
  .join(" ");
