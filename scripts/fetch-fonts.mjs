// Downloads the trimmed atelier typefaces into assets/fonts (committed, so builds do not need this script).
// next/font/google always ships a family's full latin-ext set and full axis ranges (Fraunces alone was ~390 KB);
// asking Google Fonts for exactly the characters and axis values the design uses cuts that to ~90 KB.
// Run `node scripts/fetch-fonts.mjs [name…]` after changing a weight, an axis or the character set, then update
// src/app/fonts.ts to match.

import { mkdir, writeFile } from "node:fs/promises";

const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => String.fromCodePoint(from + i)).join("");
// Basic Latin, Latin-1 (é, ö, ü in names), Romanian and Hungarian letters, and the punctuation used in the copy.
const CHARACTERS = `${range(0x20, 0x7e)}${range(0xa0, 0xff)}ĂăȘșȚțŞşŢţŐőŰű–—‘’‚“”„†•…‰‹›€№™→←↑↓≈×−≤≥`;

const FONTS = {
  "fraunces-400": "Fraunces:opsz,wght,SOFT,WONK@9..144,400,100,1",
  "fraunces-italic-400": "Fraunces:ital,opsz,wght,SOFT,WONK@1,9..144,400,100,1",
  // Only the Pedigree wordmark (18–24 px), shown on every atelier's page.
  "fraunces-wordmark-italic-500": "Fraunces:ital,opsz,wght,SOFT,WONK@1,18,500,100,1",
  "bodoni-moda-400": "Bodoni Moda:opsz,wght@6..96,400",
  "bodoni-moda-italic-400": "Bodoni Moda:ital,opsz,wght@1,6..96,400",
  "cormorant-garamond-500": "Cormorant Garamond:wght@500",
  "cormorant-garamond-italic-500": "Cormorant Garamond:ital,wght@1,500",
  "plus-jakarta-sans": "Plus Jakarta Sans:wght@400..700",
  inter: "Inter:wght@400..700",
  "space-grotesk": "Space Grotesk:wght@400..700",
  "jetbrains-mono": "JetBrains Mono:wght@400..700",
  archivo: "Archivo:wdth,wght@100,400..700",
  "archivo-expanded-700": "Archivo:wdth,wght@125,700",
  "ibm-plex-mono-400": "IBM Plex Mono:wght@400",
  "ibm-plex-mono-500": "IBM Plex Mono:wght@500",
  "forum-400": "Forum",
  "hanken-grotesk": "Hanken Grotesk:wght@400..700",
};

// Google serves woff2 only to browsers it recognises.
const headers = {
  "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
};
const outDir = new URL("../assets/fonts/", import.meta.url);
await mkdir(outDir, { recursive: true });

// Pass names to fetch only those: node scripts/fetch-fonts.mjs forum-400
const only = process.argv.slice(2);
for (const [name, family] of Object.entries(FONTS).filter(([name]) => only.length === 0 || only.includes(name))) {
  const css = await fetch(`https://fonts.googleapis.com/css2?${new URLSearchParams({ family, text: CHARACTERS })}`, { headers });
  if (!css.ok) throw new Error(`${name}: Google Fonts answered ${css.status}`);
  const urls = [...(await css.text()).matchAll(/url\((https:[^)]+)\)/g)].map((match) => match[1]);
  if (urls.length !== 1) throw new Error(`${name}: expected one file, got ${urls.length}`);
  const file = Buffer.from(await (await fetch(urls[0], { headers })).arrayBuffer());
  if (file.subarray(0, 4).toString() !== "wOF2") throw new Error(`${name}: not a woff2 file`);
  await writeFile(new URL(`${name}.woff2`, outDir), file);
  console.log(`${name.padEnd(32)}${(file.length / 1024).toFixed(1)} KB`);
}
