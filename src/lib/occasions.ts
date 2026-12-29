// Gift pages: products from every atelier gathered by occasion (/cadouri/[ocazie]). A product lists the occasions it
// suits in Product.occasions, edited in /admin/products.

export const OCCASION_KEYS = ["martisor", "nunta-botez", "pentru-el", "casa", "identificare", "memorial"] as const;
export type OccasionKey = (typeof OCCASION_KEYS)[number];

export interface Occasion {
  key: OccasionKey;
  /** Menu label. */
  label: string;
  title: string;
  lead: string;
  seoTitle: string;
  seoDescription: string;
}

export const OCCASIONS: Record<OccasionKey, Occasion> = {
  martisor: {
    key: "martisor",
    label: "Mărțișor & 8 Martie",
    title: "Mărțișoare care rămân și după ce trece primăvara.",
    lead: "Bănuți mici din alamă, inox și argint, gravați cu un nume, o inițială sau un ghiocel. Pentru 14 februarie, Dragobete, 1 și 8 martie. Comandă din timp: fiecare piesă se gravează separat.",
    seoTitle: "Mărțișoare gravate din alamă și argint",
    seoDescription:
      "Mărțișoare personalizate din alamă, inox și argint 925, gravate mecanic cu nume, inițiale sau ghiocei. Reduceri pentru clase, colegi și firme.",
  },
  "nunta-botez": {
    key: "nunta-botez",
    label: "Nuntă & botez",
    title: "Pentru zilele care se țin minte după dată.",
    lead: "Bănuți, lingurițe, monede aniversare și butoni gravați cu nume și date. Pentru miri, nași, părinți și fini.",
    seoTitle: "Cadouri gravate pentru nuntă și botez",
    seoDescription:
      "Cadouri de nuntă și botez gravate mecanic: bănuți și lingurițe din argint 925, monede aniversare, butoni și brățări cu nume și dată.",
  },
  "pentru-el": {
    key: "pentru-el",
    label: "Pentru el",
    title: "Metal de purtat în buzunar.",
    lead: "Brichete, port-carduri, brelocuri din titan și pahare, gravate cu o inițială, o dată sau o vorbă pe care doar el o înțelege.",
    seoTitle: "Cadouri gravate pentru bărbați",
    seoDescription:
      "Brichete, port-carduri, brelocuri din titan, butoni și pahare gravate mecanic cu monogramă sau mesaj. Cadouri pentru bărbați, livrate în toată România.",
  },
  casa: {
    key: "casa",
    label: "Casă, birou & HoReCa",
    title: "Pentru uși, pereți și mese.",
    lead: "Plăcuțe de ușă, numere de casă și de masă, brelocuri de cabană și tablouri gravate în alamă, cupru și bronz.",
    seoTitle: "Plăcuțe de ușă, numere de casă și tablouri din alamă",
    seoDescription:
      "Plăcuțe de ușă și numere de casă din alamă gravată, numere de masă pentru restaurante, brelocuri de cabană și tablouri din metal gravat.",
  },
  identificare: {
    key: "identificare",
    label: "Identificare & siguranță",
    title: "Datele care contează, mereu la îndemână.",
    lead: "Medalioane pentru animale și brățări cu datele medicale și un contact de urgență, gravate să rămână lizibile.",
    seoTitle: "Brățări medicale și medalioane de identificare",
    seoDescription:
      "Brățări de identificare medicală din inox 316L și medalioane pentru câini și pisici, gravate cu nume, telefon și informații importante.",
  },
  memorial: {
    key: "memorial",
    label: "În amintire",
    title: "Un nume păstrat în metal.",
    lead: "Plăci comemorative pentru oameni și animale dragi. Dacă ai nevoie de ajutor cu textul, scrie-ne la mențiuni și îl așezăm împreună.",
    seoTitle: "Plăci comemorative gravate",
    seoDescription:
      "Plăci comemorative din alamă și bronz pentru oameni și animale dragi, gravate mecanic cu nume, ani și un gând scurt.",
  },
};

export const isOccasion = (value: unknown): value is OccasionKey => (OCCASION_KEYS as readonly unknown[]).includes(value);

export const occasionHref = (key: OccasionKey) => `/cadouri/${key}`;
