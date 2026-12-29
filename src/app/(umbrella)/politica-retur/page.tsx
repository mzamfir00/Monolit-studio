import type { Metadata } from "next";
import Link from "next/link";
import { CompanyBlock, LegalPage } from "@/components/legal/LegalPage";
import { ADDONS } from "@/lib/addons";
import { formatRon } from "@/lib/format";
import { company } from "@/lib/server/company";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Politica de retur",
  description:
    "De ce piesele gravate la comandă nu pot fi returnate (art. 16 lit. c din O.U.G. 34/2014) și cum le refacem gratuit, pe viață, dacă greșeala de gravură este a atelierului.",
  path: "/politica-retur",
  hubImage: true,
});
export const dynamic = "force-dynamic";

export default function ReturnPolicyPage() {
  const seller = company();
  return (
    <LegalPage
      eyebrow="Informații legale"
      title="Politica de retur"
      updated="1 noiembrie 2026"
      intro={
        <p>
          Fiecare piesă este gravată mecanic pe numele tău, după datele introduse de tine în configurator. Din acest motiv nu
          poate fi returnată ca un produs de raft — dar orice greșeală a atelierului o reparăm gratuit, oricât timp ar trece.
        </p>
      }
      sections={[
        {
          id: "personalizate",
          title: "Produsele personalizate nu pot fi returnate",
          body: (
            <>
              <p>
                Conform <strong>art. 16 lit. c din O.U.G. nr. 34/2014</strong>, dreptul de retragere de 14 zile nu se aplică
                produselor confecționate după specificațiile consumatorului sau personalizate în mod clar. Piesele noastre sunt
                gravate cu textul, fontul, simbolul sau schița alese de tine și nu mai pot fi vândute altcuiva.
              </p>
              <p>
                Înainte de plată confirmi, printr-o bifă obligatorie, că ai verificat datele de personalizare și că ai înțeles
                această excepție. Gravăm exact textul introdus, literă cu literă, așa cum apare în rezumatul comenzii și în contul
                tău.
              </p>
            </>
          ),
        },
        {
          id: "garantie-atelier",
          title: "Garanția atelierului, pe viață",
          body: (
            <>
              <p>
                Dacă piesa primită diferă de comanda ta din vina noastră — o literă greșită, alt font, alt simbol sau altă față
                gravată decât cea aleasă — o refacem <strong>gratuit, pe un semifabricat nou, oricând</strong>, fără limită de
                timp, inclusiv transportul în ambele sensuri.
              </p>
              <p>
                Comparăm piesa cu textul salvat în comandă (îl găsești în pagina de urmărire și în{" "}
                <Link href="/contul-meu/comenzi">Comenzile mele</Link>). Garanția nu acoperă greșelile din textul introdus de
                tine, pe care le gravăm exact cum au fost scrise.
              </p>
            </>
          ),
        },
        {
          id: "conformitate",
          title: "Garanția legală de conformitate",
          body: (
            <p>
              Excepția de la dreptul de retragere nu îți limitează drepturile legale: pentru orice defect sau neconformitate
              (material, finisaj, prindere) beneficiezi de garanția legală de conformitate prevăzută de O.U.G. nr. 140/2021 —
              reparare, înlocuire, reducerea prețului sau rezoluțiunea contractului, în termen de 2 ani de la livrare.
            </p>
          ),
        },
        {
          id: "accesorii",
          title: "Accesoriile nepersonalizate se pot returna în 14 zile",
          body: (
            <>
              <p>
                Accesoriile adăugate din coș nu sunt gravate, deci pentru ele ai dreptul legal de retragere de 14 zile de la
                primire, fără să motivezi decizia:
              </p>
              <ul>
                {ADDONS.map((addon) => (
                  <li key={addon.code}>
                    {addon.name} ({formatRon(addon.priceBani)})
                  </li>
                ))}
              </ul>
              <p>
                Ne anunți în scris (e-mail la {seller.email}), cu numărul comenzii, apoi trimiți accesoriul nefolosit, în
                ambalajul original. Costul returului este suportat de tine. Rambursăm valoarea pe cardul folosit la plată în cel
                mult 14 zile de la primirea notificării, putând amâna rambursarea până primim produsul înapoi.
              </p>
            </>
          ),
        },
        {
          id: "transport",
          title: "Colete deteriorate la livrare",
          body: (
            <p>
              Verifică coletul la primire. Dacă ambalajul este vizibil deteriorat, cere curierului întocmirea unui proces-verbal
              sau fotografiază coletul înainte de a-l deschide și scrie-ne în 48 de ore. Înlocuim piesa afectată fără costuri.
            </p>
          ),
        },
        {
          id: "contact",
          title: "Cum ne semnalezi o problemă",
          body: (
            <>
              <p>
                Scrie-ne la <strong>{seller.email}</strong> sau sună la {seller.phone}, cu numărul comenzii (MG-…) și câteva
                fotografii ale piesei. Răspundem în cel mult 2 zile lucrătoare.
              </p>
              <CompanyBlock company={seller} />
            </>
          ),
        },
      ]}
    />
  );
}
