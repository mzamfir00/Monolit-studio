import type { Metadata } from "next";
import Link from "next/link";
import { CompanyBlock, LegalPage } from "@/components/legal/LegalPage";
import { formatRon } from "@/lib/format";
import { FREE_SHIPPING_FROM_BANI, SHIPPING_METHODS } from "@/lib/pricing";
import { company } from "@/lib/server/company";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Termeni și condiții",
  description:
    "Condițiile de vânzare pentru piesele gravate mecanic la comandă: comandă, plată exclusiv cu cardul, producție, livrare prin curier sau easybox, garanții și litigii.",
  path: "/termeni-si-conditii",
  hubImage: true,
});
export const dynamic = "force-dynamic";

export default function TermsPage() {
  const seller = company();
  return (
    <LegalPage
      eyebrow="Informații legale"
      title="Termeni și condiții"
      updated="1 noiembrie 2026"
      intro={
        <p>
          Acești termeni se aplică tuturor comenzilor plasate pe acest site. Plasând o comandă, confirmi că i-ai citit și îi
          accepți.
        </p>
      }
      sections={[
        {
          id: "operator",
          title: "Cine vinde",
          body: (
            <>
              <p>
                Site-ul și magazinul sunt operate de {seller.legalName} („atelierul”, „noi”), sub numele comercial {seller.brand}:
              </p>
              <CompanyBlock company={seller} />
            </>
          ),
        },
        {
          id: "produse",
          title: "Produsele și personalizarea",
          body: (
            <>
              <p>
                Piesele sunt gravate mecanic, cu diamant sau prin frezare rotativă, pe mașini Gravograph M20. Desenele și
                previzualizările din configurator sunt orientative și la scară; compoziția finală o verificăm manual înainte de
                gravare.
              </p>
              <p>
                Gravăm exact textul introdus de tine, în limitele de rânduri și caractere ale fiecărei piese. Pentru schițele și
                siglele încărcate garantezi că ai dreptul să le folosești. Putem refuza, cu rambursarea integrală a plății, texte
                sau imagini care încalcă legea ori drepturile altor persoane.
              </p>
            </>
          ),
        },
        {
          id: "preturi",
          title: "Prețuri",
          body: (
            <p>
              Prețurile sunt exprimate în lei (RON) și includ TVA, acolo unde se aplică. Prețul final, cu gravura, opțiunile
              alese, reducerile de volum și transportul, este afișat înainte de plată. Prețul plătit nu se mai modifică după
              confirmarea comenzii.
            </p>
          ),
        },
        {
          id: "comanda",
          title: "Comanda și încheierea contractului",
          body: (
            <p>
              Contractul se încheie în momentul în care plata cu cardul este confirmată. Primești numărul comenzii (MG-…), o
              pagină de urmărire și, prin e-mail, confirmarea comenzii și factura. Dacă ți-ai creat cont, comanda apare și în{" "}
              <Link href="/contul-meu/comenzi">Comenzile mele</Link>.
            </p>
          ),
        },
        {
          id: "plata",
          title: "Plata exclusiv cu cardul",
          body: (
            <p>
              Plata se face doar online, cu cardul, pe pagina securizată Stripe; datele cardului nu ajung la noi. Nu acceptăm
              plata ramburs: o piesă gravată pe numele tău nu mai poate fi vândută altcuiva dacă nu este ridicată. Producția
              începe numai după confirmarea plății.
            </p>
          ),
        },
        {
          id: "livrare",
          title: "Producție și livrare",
          body: (
            <>
              <p>
                Termenul de execuție este afișat pe pagina fiecărei piese, în zile lucrătoare de la plată. După expediere primești
                numărul AWB. Livrăm în toată România:
              </p>
              <ul>
                {Object.values(SHIPPING_METHODS).map((method) => (
                  <li key={method.label}>
                    {method.label}: {formatRon(method.feeBani)}
                  </li>
                ))}
                <li>Livrarea este gratuită pentru comenzile de la {formatRon(FREE_SHIPPING_FROM_BANI)}.</li>
              </ul>
            </>
          ),
        },
        {
          id: "retragere",
          title: "Dreptul de retragere",
          body: (
            <p>
              Produsele personalizate sunt exceptate de la dreptul de retragere conform art. 16 lit. c din O.U.G. nr. 34/2014.
              Accesoriile nepersonalizate se pot returna în 14 zile. Detaliile, inclusiv garanția atelierului pentru greșelile de
              gravură, sunt în <Link href="/politica-retur">Politica de retur</Link>.
            </p>
          ),
        },
        {
          id: "garantii",
          title: "Garanții",
          body: (
            <p>
              Toate produsele beneficiază de garanția legală de conformitate (O.U.G. nr. 140/2021), 2 ani de la livrare. În plus,
              refacem gratuit, pe viață, orice piesă gravată greșit din vina atelierului.
            </p>
          ),
        },
        {
          id: "factura",
          title: "Factura",
          body: (
            <p>
              Emitem factura fiscală după confirmarea plății, pe datele de facturare introduse (persoană fizică sau juridică, cu
              CUI și Nr. Reg. Com.). O poți descărca din e-mailul de confirmare, din pagina de urmărire și din contul tău.
            </p>
          ),
        },
        {
          id: "cont",
          title: "Contul de client",
          body: (
            <p>
              Contul este opțional. Ești responsabil pentru păstrarea confidențialității parolei. Poți cere oricând ștergerea
              contului, în condițiile din <Link href="/politica-confidentialitate">Politica de confidențialitate</Link>.
            </p>
          ),
        },
        {
          id: "proprietate",
          title: "Proprietate intelectuală",
          body: (
            <p>
              Conținutul site-ului (texte, desene ale pieselor, simboluri vectoriale, elemente grafice) aparține atelierului și nu
              poate fi copiat fără acordul nostru. Simbolurile din bibliotecă pot fi gravate pe piesele comandate.
            </p>
          ),
        },
        {
          id: "litigii",
          title: "Reclamații și litigii",
          body: (
            <>
              <p>
                Reclamațiile se trimit la {seller.email}; răspundem în cel mult 2 zile lucrătoare și încercăm întotdeauna o
                soluție amiabilă.
              </p>
              <p>
                Te poți adresa și Autorității Naționale pentru Protecția Consumatorilor (ANPC), prin procedura de{" "}
                <a href="https://anpc.ro/ce-este-sal/" target="_blank" rel="noopener noreferrer">
                  Soluționare Alternativă a Litigiilor (SAL)
                </a>
                , sau platformei europene de{" "}
                <a href="https://ec.europa.eu/consumers/odr" target="_blank" rel="noopener noreferrer">
                  Soluționare Online a Litigiilor (SOL)
                </a>
                . Contractului i se aplică legea română.
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
