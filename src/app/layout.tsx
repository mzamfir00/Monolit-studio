import type { Metadata } from "next";
import type { ReactNode } from "react";
import { MaterialDefs } from "@/components/product/MaterialDefs";
import { JsonLd } from "@/components/seo/JsonLd";
import { BRAND_NAME } from "@/lib/brand";
import { company } from "@/lib/server/company";
import { siteUrl } from "@/lib/site";
import { organizationLd } from "@/lib/structured-data";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  // Resolves canonical and Open Graph paths to absolute URLs.
  metadataBase: siteUrl(),
  applicationName: BRAND_NAME,
  title: {
    default: `${BRAND_NAME} — Atelier de gravură mecanică`,
    template: `%s · ${BRAND_NAME}`,
  },
  description:
    "Atelier de gravură mecanică pe trei mașini Gravograph M20: alamă masivă, argint 925, titan și inox, gravate cu diamantul sau frezate rotativ.",
  openGraph: { type: "website", siteName: BRAND_NAME, locale: "ro_RO" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ro" className={fontVariables}>
      <body>
        <JsonLd data={organizationLd(company())} />
        <MaterialDefs />
        {children}
      </body>
    </html>
  );
}
