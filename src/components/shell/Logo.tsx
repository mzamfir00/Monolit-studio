import { BRAND_NAME } from "@/lib/brand";
import { cn } from "@/lib/format";
import { LOGO_SYMBOL, LOGO_WORDMARK, type Outline } from "@/lib/logo";

function Glyphs({ outline, className }: { outline: Outline; className?: string }) {
  return (
    <svg
      viewBox={`0 0 ${outline.width} ${outline.height}`}
      aria-hidden="true"
      fill="currentColor"
      className={cn("w-auto shrink-0", className)}
    >
      <path fillRule="evenodd" d={outline.path} />
    </svg>
  );
}

/** The symbol alone, in currentColor. Size it by height (`h-8`); it is decorative, so name it beside or around it. */
export function LogoSymbol({ className }: { className?: string }) {
  return <Glyphs outline={LOGO_SYMBOL} className={className} />;
}

/** The drawn name, in currentColor, read aloud as the shop's name. Size it by height. */
export function LogoWordmark({ className }: { className?: string }) {
  return (
    <span className="inline-flex">
      <Glyphs outline={LOGO_WORDMARK} className={className} />
      <span className="sr-only">{BRAND_NAME}</span>
    </span>
  );
}
