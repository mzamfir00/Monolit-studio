"use client";

import Link from "next/link";
import { useId, useRef } from "react";
import { Menu, X } from "lucide-react";

/** The masthead's links on phones, in a native popover: it closes on Escape, on a tap outside and on any link. */
export function MobileMenu({ label, links }: { label: string; links: Array<[href: string, label: string]> }) {
  const id = useId();
  const panel = useRef<HTMLDivElement>(null);
  const close = () => panel.current?.hidePopover();
  return (
    <div className="flex shrink-0 items-center md:hidden">
      <button
        type="button"
        popoverTarget={id}
        className="menu-button flex h-11 items-center gap-2 rounded-branch px-2.5 text-sm font-medium text-ink"
      >
        <Menu className="size-5" strokeWidth={1.5} aria-hidden="true" />
        <span className="menu-word">Meniu</span>
      </button>
      <div ref={panel} id={id} popover="auto" className="menu-panel text-ink">
        <div className="flex items-center justify-between border-b border-line pl-5 pr-2">
          <p className="display py-4 text-2xl">Meniu</p>
          <button type="button" onClick={close} aria-label="Închide meniul" className="grid size-11 place-items-center">
            <X className="size-5" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
        <nav aria-label={label}>
          <ul>
            {links.map(([href, text]) => (
              <li key={href} className="border-b border-line last:border-0">
                <Link href={href} onClick={close} className="block px-5 py-4 text-lg">
                  {text}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
