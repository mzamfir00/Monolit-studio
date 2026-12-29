import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Resolve metadata before streaming for every visitor, so <title>, canonical, Open Graph and JSON-LD sit in the
  // initial <head> for all crawlers (Bing, social previews, AI crawlers), not only the ones Next.js lists as HTML-only.
  // Metadata comes from the cached catalogue, so the extra wait is negligible.
  htmlLimitedBots: /.*/,
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        // Nobody may frame the shop or the admin (clickjacking); order links keep their key out of other sites' logs.
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      ],
    },
  ],
  // Share images and generated PDFs (test invoices, AWB labels) read their fonts from disk at request time; make
  // sure serverless bundles ship them.
  outputFileTracingIncludes: {
    "/**/opengraph-image*": ["./assets/og-fonts/*.ttf"],
    "/api/**/*": ["./assets/og-fonts/plus-jakarta-sans-*.ttf"],
    "/admin/**/*": ["./assets/og-fonts/plus-jakarta-sans-*.ttf"],
  },
};

export default nextConfig;
