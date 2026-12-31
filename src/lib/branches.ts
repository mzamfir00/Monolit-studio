import { BRAND_NAME } from "./brand";
import type { Atelier, Branch, Machine } from "./types";
import { BRANCHES } from "./types";

export interface Pillar {
  icon:
    | "shield"
    | "layers"
    | "phone"
    | "gem"
    | "sparkles"
    | "gift"
    | "flame"
    | "crosshair"
    | "hourglass"
    | "calculator"
    | "receipt"
    | "factory"
    | "pen"
    | "grid"
    | "hammer";
  title: string;
  body: string;
}

export interface AtelierConfig {
  key: Atelier;
  href: string;
  name: string;
  /** Label in the Atelier Switcher. */
  shortName: string;
  category: string;
  tagline: string;
  eyebrow: string;
  heroTitle: string;
  /** Words of heroTitle set in the atelier's accent style (italic, molten copper…). */
  heroAccent?: string;
  heroLead: string;
  heroProductSlug?: string;
  machine?: Machine;
  /** How this atelier's metals are cut, above the drawings of the technique. */
  craftTitle?: string;
  craftLead?: string;
  pillars: Pillar[];
  collectionTitle: string;
  collectionLead: string;
  /** Search result title (before the "· Atelier" suffix) and meta description, with the terms people search for. */
  seoTitle: string;
  seoDescription: string;
}

export const ATELIERS: Record<Atelier, AtelierConfig> = {
  umbrella: {
    key: "umbrella",
    href: "/",
    name: BRAND_NAME,
    shortName: BRAND_NAME,
    category: "Atelierul-mamă",
    tagline: "Gravură mecanică pentru o viață întreagă.",
    eyebrow: "Atelier de gravură mecanică · România",
    heroTitle: "Gravură mecanică, pentru o viață întreagă.",
    heroLead:
      "Tăiem numele tău în alamă masivă, argint 925, titan și inox, cu vârf de diamant sau cu freză. Fără laser, pentru piese care se moștenesc.",
    pillars: [],
    collectionTitle: "Capodopere din toate atelierele",
    collectionLead: "Piese alese din fiecare atelier, gravate pe mașina potrivită metalului.",
    seoTitle: "Gravură mecanică personalizată",
    seoDescription:
      "Gravură mecanică personalizată pe Gravograph M20: medalioane pentru câini, bijuterii din argint 925, brichete și brelocuri de hotel, livrate în toată România.",
  },
  pet: {
    key: "pet",
    href: "/pet",
    name: "Maison Pedigree",
    shortName: "Pedigree",
    category: "Animale de companie",
    tagline: "Identitate în alamă masivă pentru cei care nu pot spune cine sunt.",
    eyebrow: "Atelier pentru animale de companie",
    heroTitle: "Numele lor, gravat în alamă masivă.",
    heroAccent: "alamă masivă",
    heroLead:
      "Medalioane grele, zgărzi din piele vegetală și boluri din stejar — fiecare gravat mecanic, în adâncime, ca să reziste unei vieți întregi de alergat prin iarbă.",
    heroProductSlug: "medalion-hexagonal-alama-masiva",
    machine: "M20_OLD_GEN_1",
    craftTitle: "Cum ajunge numele în metal",
    craftLead:
      "Medalioanele de 3 mm se frezează adânc. Plăcuțele de pe zgardă și de pe bol se gravează cu diamantul, pentru o linie fină și lucioasă.",
    pillars: [
      {
        icon: "shield",
        title: "Alamă de 3 mm",
        body: "Medalioanele sunt tăiate din bară masivă, nu ștanțate din tablă. Nu se îndoaie și nu se rup în dinți.",
      },
      {
        icon: "layers",
        title: "Gravură în adâncime",
        body: "Frezăm rotativ la 0,30 mm. Literele nu se șterg prin frecarea de zgardă, nici după ani de joacă.",
      },
      {
        icon: "phone",
        title: "Verso pentru stăpân",
        body: "Pe spate: telefonul tău și „Cip: Da” — tot ce are nevoie cine îl găsește.",
      },
    ],
    collectionTitle: "Colecția Pedigree",
    collectionLead: "Piese de identificare și de casă, gândite pentru câini care trăiesc afară, la apă și în noroi.",
    seoTitle: "Medalioane gravate pentru câini",
    seoDescription:
      "Medalioane din alamă masivă de 3 mm, zgărzi din piele și boluri din stejar, gravate mecanic în adâncime cu numele animalului și telefonul tău.",
  },
  jewelry: {
    key: "jewelry",
    href: "/jewelry",
    name: "Maison Aurum",
    shortName: "Aurum",
    category: "Bijuterii & ceremonii",
    tagline: "Argint 925 și lumina unei linii trase cu diamantul.",
    eyebrow: "Bijuterii fine & obiecte de ceremonie",
    heroTitle: "Lumina unei linii trase cu diamantul.",
    heroAccent: "cu diamantul",
    heroLead:
      "Pandantive, butoni și brățări din argint 925, gravate pe cea mai nouă mașină M20 din atelier — cu vârf de diamant, pentru o linie strălucitoare pe care laserul nu o poate imita.",
    heroProductSlug: "pandantiv-banut-argint-925",
    machine: "M20_NEW_GEN",
    craftTitle: "O linie trasă, nu arsă",
    craftLead:
      "Argintul ajunge pe cea mai nouă mașină M20 din atelier, unde linia de diamant trebuie să rămână perfect egală pe câțiva milimetri.",
    pillars: [
      {
        icon: "gem",
        title: "Argint 925 masiv",
        body: "Bănuți de 1,2 mm, butoni de 14 g pe pereche, brățări de 7,5 g. Greutate reală, nu placaj.",
      },
      {
        icon: "sparkles",
        title: "Linie de diamant",
        body: "Diamantul comprimă metalul și lasă o linie lucioasă, care prinde lumina la fiecare mișcare.",
      },
      {
        icon: "gift",
        title: "Gata de dăruit",
        body: "La cerere: cutie rigidă de atelier cu inserție de catifea și certificat de gravură mecanică.",
      },
    ],
    collectionTitle: "Colecția Aurum",
    collectionLead: "Bijuterii și obiecte de ceremonie, gravate cu diamantul pe suprafețe de câțiva milimetri.",
    seoTitle: "Bijuterii gravate din argint 925",
    seoDescription:
      "Pandantive, butoni și brățări din argint 925, gravate cu vârf de diamant: inițiale, date și monograme, gata de dăruit în cutie de catifea.",
  },
  vault: {
    key: "vault",
    href: "/vault",
    name: "The Brass Vault",
    shortName: "Brass Vault",
    category: "EDC · Barware · Executive",
    tagline: "Obiecte grele de purtat zilnic. Gravuri care se simt.",
    eyebrow: "EDC · Barware · Executive",
    heroTitle: "Obiecte grele. Gravuri care se simt.",
    heroAccent: "Gravuri care se simt.",
    heroLead:
      "Brichete din alamă masivă, port-carduri din titan și ploști din inox 316L — obiecte de purtat zilnic, gravate să îmbătrânească odată cu tine.",
    heroProductSlug: "bricheta-alama-masiva",
    machine: "M20_OLD_GEN_1",
    craftTitle: "Metalul alege scula",
    craftLead:
      "Alama se frezează adânc. Pe titan și inox alegem, după piesă, între diamant și freză. Aceeași mașină M20, două scule.",
    pillars: [
      {
        icon: "flame",
        title: "Metal masiv, nu placat",
        body: "Alamă cu pereți de 1,5 mm, titan Grad 5, inox 316L. Fără straturi care se cojesc.",
      },
      {
        icon: "crosshair",
        title: "Frezat sau cu diamant",
        body: "Canal frezat de 0,20 mm în alamă, linie de diamant sau freză pe titan și inox. Tehnica se alege după piesă.",
      },
      {
        icon: "hourglass",
        title: "Patina face parte din design",
        body: "Alama brută se închide la culoare în buzunar. Gravura rămâne, doar devine a ta.",
      },
    ],
    collectionTitle: "Inventarul Vault",
    collectionLead: "Unelte de buzunar și de bar, cântărite în grame și gravate în sutimi de milimetru.",
    seoTitle: "Brichete și cadouri gravate pentru bărbați",
    seoDescription:
      "Brichete din alamă masivă, port-carduri din titan și ploști din inox 316L, gravate mecanic cu monograma sau mesajul tău. Cadouri care durează o viață.",
  },
  corporate: {
    key: "corporate",
    href: "/corporate",
    name: "Maison Bespoke",
    shortName: "Bespoke",
    category: "B2B · HoReCa · Cabane",
    tagline: "Identitate gravată, la scară, pentru hoteluri, cabane și companii.",
    eyebrow: "B2B · HoReCa · Cabane montane",
    heroTitle: "Identitate gravată, la scară.",
    heroAccent: "la scară.",
    heroLead:
      "Brelocuri grele pentru cabane și hoteluri, plachete de onoare și plăcuțe nominale — produse în serie pe un M20 dedicat, cu aceeași precizie de la prima la a suta piesă.",
    heroProductSlug: "breloc-greu-cabana-montana",
    machine: "M20_OLD_GEN_2",
    craftTitle: "Prima piesă și a suta, identice",
    craftLead: "Seriile rulează pe un M20 dedicat: același fișier și aceeași sculă, de la prima bucată la ultima.",
    pillars: [
      {
        icon: "calculator",
        title: "Prețuri de volum",
        body: "Reduceri progresive de la 5 sau 10 bucăți, până la −25% pentru serii de peste 100 de piese.",
      },
      {
        icon: "receipt",
        title: "Facturare pe firmă",
        body: "Comandă ca persoană juridică, cu CUI și număr de Registrul Comerțului pe factură.",
      },
      {
        icon: "factory",
        title: "Mașină dedicată seriilor",
        body: "Un M20 e rezervat seriilor: același fișier, aceeași sculă, piese identice.",
      },
    ],
    collectionTitle: "Catalog Bespoke",
    collectionLead: "Piese pentru recepții, cabane și ceremonii de companie — cu tarife pe tranșe de volum.",
    seoTitle: "Brelocuri de hotel și plachete gravate",
    seoDescription:
      "Brelocuri grele pentru hoteluri și cabane, plachete de onoare și plăcuțe nominale gravate în serie, cu reduceri de volum și factură pe firmă (CUI).",
  },
  art: {
    key: "art",
    href: "/art",
    name: "Maison Burin",
    shortName: "Burin",
    category: "Tablouri din metal",
    tagline: "Tablouri desenate numai din linii, în alamă, cupru și bronz.",
    eyebrow: "Galeria de gravură în metal",
    heroTitle: "Tablouri trase linie cu linie în alamă.",
    heroAccent: "linie cu linie",
    heroLead:
      "Fiecare lucrare e desenată ca o gravură veche: numai din linii, fără cerneală și fără print. Vârful de diamant le trage în plăci de alamă, cupru sau bronz, iar lumina din cameră face restul.",
    heroProductSlug: "tablou-marea-8-placi",
    machine: "M20_OLD_GEN_2",
    craftTitle: "Placă după placă, cu diamantul",
    craftLead: "Un tablou se gravează pe rând, cu aceeași sculă pe toate plăcile, ca liniile să se continue de la una la alta.",
    pillars: [
      {
        icon: "pen",
        title: "Doar linii",
        body: "Fără print și fără vopsea care se decolorează. Desenul e făcut din mii de linii trase în metal și se schimbă odată cu lumina.",
      },
      {
        icon: "grid",
        title: "Plăci de 96 mm",
        body: "Lucrările mari sunt împărțite pe plăci gravate una câte una. Desenul continuă de la o placă la alta, până la jumătate de metru lățime.",
      },
      {
        icon: "hammer",
        title: "Gata de agățat",
        body: "Plăcile vin montate pe un panou de stejar închis la culoare, cu agățătoare pe spate și o plăcuță pentru titlu sau dedicație.",
      },
    ],
    collectionTitle: "Lucrările din galerie",
    collectionLead: "Desene originale, gravate la comandă. Alegi metalul și textul de pe plăcuța cu titlu.",
    seoTitle: "Tablouri gravate în alamă, cupru și bronz",
    seoDescription:
      "Tablouri din metal gravate mecanic cu vârf de diamant: munți, păduri, marea sau fotografia ta, pe plăci de alamă, cupru și bronz montate pe stejar.",
  },
};

export const ATELIER_ORDER: Atelier[] = ["umbrella", ...BRANCHES];

export function isBranch(value: string): value is Branch {
  return (BRANCHES as readonly string[]).includes(value);
}
