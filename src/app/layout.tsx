import type { Metadata } from "next";
import type { ReactNode } from "react";
import { MaterialDefs } from "@/components/product/MaterialDefs";
import { JsonLd } from "@/components/seo/JsonLd";
import { company } from "@/lib/server/company";
import { SITE_NAME, siteUrl } from "@/lib/site";
import { organizationLd } from "@/lib/structured-data";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  // Resolves canonical and Open Graph paths to absolute URLs.
  metadataBase: siteUrl(),
  applicationName: SITE_NAME,
  title: {
    default: "Maison Gravure — Atelier de gravură mecanică",
    template: "%s · Maison Gravure",
  },
  description:
    "Atelier de gravură mecanică pe trei mașini Gravograph M20: alamă masivă, argint 925, titan și inox, gravate cu diamantul sau frezate rotativ.",
  openGraph: { type: "website", siteName: SITE_NAME, locale: "ro_RO" },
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
