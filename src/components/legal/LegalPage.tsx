import Link from "next/link";
import type { ReactNode } from "react";

/** Long-form legal document in the hub's editorial style: numbered sections with a table of contents. */
export function LegalPage({
  eyebrow,
  title,
  updated,
  intro,
  sections,
}: {
  eyebrow: string;
  title: string;
  updated: string;
  intro: ReactNode;
  sections: Array<{ id: string; title: string; body: ReactNode }>;
}) {
  return (
    <article className="mx-auto grid max-w-6xl gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-16 lg:py-20">
      <header className="grid content-start gap-4 lg:col-span-2">
        <p className="eyebrow text-metal-text">{eyebrow}</p>
        <h1 className="display text-h2">{title}</h1>
        <p className="text-sm text-muted">Ultima actualizare: {updated}</p>
        <div className="max-w-3xl text-lg leading-relaxed text-muted">{intro}</div>
      </header>
      <nav aria-label="Cuprins" className="hidden lg:block">
        <ol className="sticky top-20 grid gap-2 border-l border-line pl-4 text-sm">
          {sections.map((section, index) => (
            <li key={section.id}>
              <a href={`#${section.id}`} className="text-muted hover:text-ink">
                {index + 1}. {section.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>
      <div className="grid gap-10">
        {sections.map((section, index) => (
          <section key={section.id} id={section.id} aria-labelledby={`${section.id}-titlu`} className="grid scroll-mt-20 gap-4">
            <h2 id={`${section.id}-titlu`} className="display text-2xl">
              {index + 1}. {section.title}
            </h2>
            <div className="grid max-w-3xl gap-3 leading-relaxed [&_a]:underline [&_a]:underline-offset-4 [&_li]:ml-5 [&_li]:list-disc [&_ul]:grid [&_ul]:gap-2">
              {section.body}
            </div>
          </section>
        ))}
        <p className="border-t border-line pt-6 text-sm text-muted">
          Vezi și:{" "}
          <Link href="/termeni-si-conditii" className="underline underline-offset-4">
            Termeni și condiții
          </Link>{" "}
          ·{" "}
          <Link href="/politica-retur" className="underline underline-offset-4">
            Politica de retur
          </Link>{" "}
          ·{" "}
          <Link href="/politica-confidentialitate" className="underline underline-offset-4">
            Politica de confidențialitate
          </Link>
        </p>
      </div>
    </article>
  );
}

export function CompanyBlock({
  company,
}: {
  company: {
    legalName: string;
    cui: string;
    regCom: string;
    address: string;
    city: string;
    county: string;
    email: string;
    phone: string;
  };
}) {
  return (
    <dl className="grid grid-cols-[9rem_minmax(0,1fr)] gap-x-4 gap-y-1.5 rounded-branch border border-line bg-surface p-4 text-sm">
      <dt className="text-muted">Denumire</dt>
      <dd>{company.legalName}</dd>
      <dt className="text-muted">CUI</dt>
      <dd>{company.cui}</dd>
      <dt className="text-muted">Nr. Reg. Com.</dt>
      <dd>{company.regCom}</dd>
      <dt className="text-muted">Sediu</dt>
      <dd>
        {company.address}, {company.city}, jud. {company.county}
      </dd>
      <dt className="text-muted">E-mail</dt>
      <dd>{company.email}</dd>
      <dt className="text-muted">Telefon</dt>
      <dd>{company.phone}</dd>
    </dl>
  );
}
