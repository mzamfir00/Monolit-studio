/**
 * ANPC consumer-dispute badges required on Romanian shops. Drawn in the atelier's own tokens; the official ANPC
 * pictograms can replace them without changing the links.
 */
export function AnpcBadges() {
  const badges = [
    {
      href: "https://anpc.ro/ce-este-sal/",
      code: "SAL",
      label: "Soluționarea alternativă a litigiilor",
    },
    {
      href: "https://ec.europa.eu/consumers/odr",
      code: "SOL",
      label: "Soluționarea online a litigiilor",
    },
  ];
  return (
    <ul className="flex flex-wrap gap-3" aria-label="ANPC">
      {badges.map((badge) => (
        <li key={badge.code}>
          <a
            href={badge.href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-[50px] w-[250px] items-center gap-3 rounded-branch border border-line-strong bg-bg px-3 transition-colors hover:border-ink"
          >
            <span className="grid shrink-0 place-items-center rounded-sm bg-ink px-2 py-1 font-mono text-[11px] font-semibold leading-none text-bg">
              ANPC
              <span className="mt-0.5 block text-[10px] tracking-[0.2em]">{badge.code}</span>
            </span>
            <span className="text-[11px] font-medium uppercase leading-tight tracking-[0.06em]">{badge.label}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
