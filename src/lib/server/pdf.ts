import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, rgb, type PDFFont, type PDFPage } from "pdf-lib";

// Small PDF helpers for the mock invoice and the mock AWB label. The standard PDF fonts cannot draw ă â î ș ț,
// so documents embed Plus Jakarta Sans (OFL, shipped in assets/og-fonts and traced into the routes that use it).

const FONT_FILE = path.join(process.cwd(), "assets/og-fonts/plus-jakarta-sans-500.ttf");
let fontBytes: Promise<Buffer> | null = null;

export async function newDocument() {
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  fontBytes ??= readFile(FONT_FILE);
  const font = await pdf.embedFont(await fontBytes, { subset: true });
  return { pdf, font };
}

export const MM = 72 / 25.4;
export const INK = rgb(0.094, 0.094, 0.094);
export const MUTED = rgb(0.36, 0.35, 0.33);
export const ACCENT = rgb(0.118, 0.208, 0.184);

/** Draws text and returns the y below it; long text is cut to fit the width. */
export function text(
  page: PDFPage,
  font: PDFFont,
  value: string,
  {
    x,
    y,
    size = 10,
    color = INK,
    maxWidth,
  }: { x: number; y: number; size?: number; color?: ReturnType<typeof rgb>; maxWidth?: number },
) {
  let line = value;
  if (maxWidth) {
    while (line.length > 1 && font.widthOfTextAtSize(line, size) > maxWidth) line = line.slice(0, -2);
    if (line !== value) line = `${line.trimEnd()}…`;
  }
  page.drawText(line, { x, y, size, font, color });
  return y - size * 1.45;
}

export const textWidth = (font: PDFFont, value: string, size: number) => font.widthOfTextAtSize(value, size);
