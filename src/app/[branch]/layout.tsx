import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { BranchShell } from "@/components/shell/BranchShell";
import { ATELIERS, isBranch } from "@/lib/branches";
import { BRAND_NAME } from "@/lib/brand";
import { BRANCHES, type Branch } from "@/lib/types";

type Params = Promise<{ branch: string }>;

const THEME_COLORS: Record<Branch, string> = {
  pet: "#f3ede2",
  jewelry: "#faf9f6",
  vault: "#0b0c0e",
  corporate: "#e8e6e1",
  art: "#17263a",
};

export const dynamicParams = false;

export function generateStaticParams() {
  return BRANCHES.map((branch) => ({ branch }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { branch } = await params;
  if (!isBranch(branch)) return {};
  const atelier = ATELIERS[branch];
  // Page-level metadata (canonical, previews) lives in each page; the layout only sets the title suffix.
  return {
    title: { default: `${atelier.seoTitle} · ${BRAND_NAME}`, template: `%s · ${BRAND_NAME}` },
    description: atelier.seoDescription,
  };
}

export async function generateViewport({ params }: { params: Params }): Promise<Viewport> {
  const { branch } = await params;
  return isBranch(branch) ? { themeColor: THEME_COLORS[branch] } : {};
}

export default async function BranchLayout({ children, params }: { children: ReactNode; params: Params }) {
  const { branch } = await params;
  if (!isBranch(branch)) notFound();
  return <BranchShell atelier={branch}>{children}</BranchShell>;
}
