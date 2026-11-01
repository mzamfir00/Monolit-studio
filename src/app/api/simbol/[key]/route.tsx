import { ImageResponse } from "next/og";
import { getSymbol } from "@/lib/symbols";

// PNG preview of a library symbol for e-mails (Gmail and Outlook do not render inline SVG). The library is
// public, so the image is too; it is cached for a day.

export const runtime = "nodejs";

const SIZE = 192;

export async function GET(_request: Request, { params }: { params: Promise<{ key: string }> }) {
  const symbol = getSymbol((await params).key.replace(/\.png$/, ""));
  if (!symbol) return new Response("Simbol necunoscut.", { status: 404 });
  return new ImageResponse(
    <div
      style={{
        width: SIZE,
        height: SIZE,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#EFECE6",
      }}
    >
      <svg width={SIZE * 0.66} height={SIZE * 0.66} viewBox="0 0 24 24">
        {symbol.paths.map((path, index) => (
          <path
            key={index}
            d={path.d}
            {...(path.transform ? { transform: path.transform } : {})}
            fill={path.fill ? "#1E352F" : "none"}
            stroke={path.fill ? "none" : "#1E352F"}
            strokeWidth={1.4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
      </svg>
    </div>,
    { width: SIZE, height: SIZE, headers: { "Cache-Control": "public, max-age=86400, immutable" } },
  );
}
