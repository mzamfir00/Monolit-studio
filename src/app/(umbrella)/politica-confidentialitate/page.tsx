import type { Metadata } from "next";
import { CompanyBlock, LegalPage } from "@/components/legal/LegalPage";
import { company } from "@/lib/server/company";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Politica de confidențialitate",
  description:
    "Ce date personale prelucrăm pentru comenzile gravate la comandă (inclusiv textele gravate și schițele încărcate), în ce scop, cât timp și ce drepturi ai conform GDPR.",
  path: "/politica-confidentialitate",
  hubImage: true,
});
export const dynamic = "force-dynamic";

const PROCESSORS: Array<[string, string]> = [
  ["Stripe", "procesarea plăților cu cardul (datele cardului ajung doar la Stripe)"],
  ["Vercel", "găzduirea site-ului"],
  ["Neon", "baza de date în care sunt păstrate comenzile și conturile (UE, Frankfurt)"],
  ["Resend", "trimiterea e-mailurilor despre comandă și a linkurilor de resetare a parolei"],
  ["SmartBill", "emiterea facturilor fiscale și transmiterea lor în sistemul e-Factura"],
  ["Sameday", "livrarea coletelor prin curier și în easybox"],
];

export default function PrivacyPage() {
  const seller = company();
  return (
    <LegalPage
      eyebrow="Informații legale · GDPR"
      title="Politica de confidențialitate"
      updated="1 noiembrie 2026"
      intro={
        <p>
          Prelucrăm doar datele de care avem nevoie ca să gravăm, să facturăm și să livrăm piesele tale, conform Regulamentului
          (UE) 2016/679 (GDPR). Nu vindem date și nu folosim cookie-uri de publicitate.
        </p>
      }
      sections={[
        {
          id: "operator",
          title: "Operatorul datelor",
          body: (
            <>
              <p>Operatorul datelor tale este {seller.legalName}. Ne poți scrie pentru orice întrebare legată de date:</p>
              <CompanyBlock company={seller} />
            </>
          ),
        },
        {
          id: "date",
          title: "Ce date prelucrăm",
          body: (
            <ul>
              <li>Date de contact: nume, e-mail, telefon.</li>
              <li>Date de facturare: adresă; pentru firme, denumire, CUI și Nr. Reg. Com.</li>
              <li>Date de livrare: adresa sau easybox-ul ales.</li>
              <li>
                <strong>Conținutul gravurii</strong>: textele, datele, simbolurile și schițele sau fotografiile încărcate. Acestea
                pot conține date personale (nume, date de naștere, numere de telefon, scrisul de mână al cuiva) și le folosim
                exclusiv ca să executăm gravura.
              </li>
              <li>Datele contului, dacă îți faci unul: parola este păstrată doar ca hash criptografic, niciodată în clar.</li>
              <li>Date de plată: le prelucrează Stripe; noi vedem doar confirmarea plății, nu și datele cardului.</li>
            </ul>
          ),
        },
        {
          id: "scopuri",
          title: "De ce le prelucrăm",
          body: (
            <ul>
              <li>Executarea comenzii: gravare, facturare, livrare, urmărire (art. 6 alin. 1 lit. b GDPR).</li>
              <li>Obligații legale: emiterea și arhivarea facturilor, evidența contabilă (art. 6 alin. 1 lit. c).</li>
              <li>
                Siguranța contului și prevenirea fraudei, de exemplu limitarea încercărilor de autentificare (art. 6 alin. 1 lit.
                f).
              </li>
              <li>
                O singură solicitare de recenzie după livrare, în baza interesului nostru legitim; o poți refuza oricând, cu
                linkul de dezabonare din e-mail sau răspunzând „STOP” (art. 6 alin. 1 lit. f).
              </li>
            </ul>
          ),
        },
        {
          id: "destinatari",
          title: "Cui transmitem datele",
          body: (
            <>
              <p>Folosim furnizori care prelucrează datele doar la instrucțiunile noastre, pe bază de contract:</p>
              <ul>
                {PROCESSORS.map(([name, purpose]) => (
                  <li key={name}>
                    <strong>{name}</strong> — {purpose}.
                  </li>
                ))}
              </ul>
              <p>
                Pentru firme, la cererea ta verificăm CUI-ul în baza de date publică a ANAF. Unii furnizori (de exemplu Stripe,
                Vercel, Resend) pot transfera date în afara Spațiului Economic European, cu garanțiile prevăzute de GDPR (clauze
                contractuale standard sau decizii de adecvare).
              </p>
            </>
          ),
        },
        {
          id: "pastrare",
          title: "Cât timp păstrăm datele",
          body: (
            <ul>
              <li>Comenzile și facturile: pe durata prevăzută de legislația financiar-contabilă.</li>
              <li>
                Schițele încărcate și textele gravurii: cât timp este necesar pentru execuție și pentru eventuale refaceri în
                garanție; le ștergem la cerere, după livrare.
              </li>
              <li>Contul de client: până când ne ceri ștergerea lui.</li>
            </ul>
          ),
        },
        {
          id: "cookie",
          title: "Cookie-uri și stocare locală",
          body: (
            <>
              <p>Folosim exclusiv cookie-uri și stocare locală strict necesare funcționării magazinului:</p>
              <ul>
                <li>coșul de cumpărături, păstrat în browserul tău (localStorage);</li>
                <li>cookie-ul de sesiune al contului de client, dacă te autentifici;</li>
                <li>preferința privind acest anunț de cookie-uri.</li>
              </ul>
              <p>
                Nu folosim cookie-uri de analiză sau de publicitate. Pagina de plată Stripe folosește propriile cookie-uri,
                necesare securității plății.
              </p>
            </>
          ),
        },
        {
          id: "drepturi",
          title: "Drepturile tale",
          body: (
            <>
              <p>
                Ai dreptul de acces, de rectificare, de ștergere, de restricționare a prelucrării, la portabilitatea datelor și de
                opoziție. Le poți exercita scriindu-ne la {seller.email}; răspundem în cel mult o lună.
              </p>
              <p>
                Poți depune o plângere la Autoritatea Națională de Supraveghere a Prelucrării Datelor cu Caracter Personal
                (ANSPDCP),{" "}
                <a href="https://www.dataprotection.ro" target="_blank" rel="noopener noreferrer">
                  www.dataprotection.ro
                </a>
                .
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
