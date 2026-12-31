import { ImageResponse } from "next/og";
import { LOGO_SYMBOL } from "@/lib/logo";

// Home-screen icon for iPhones, which do not take an SVG; drawn from the same outlines as icon.svg.

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  const height = 116;
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#1e352f",
      }}
    >
      <svg
        width={(height * LOGO_SYMBOL.width) / LOGO_SYMBOL.height}
        height={height}
        viewBox={`0 0 ${LOGO_SYMBOL.width} ${LOGO_SYMBOL.height}`}
      >
        <path fill="#b5945b" fillRule="evenodd" d={LOGO_SYMBOL.path} />
      </svg>
    </div>,
    size,
  );
}
