// Starter catalogue of Maison Burin. Prices, stock and lead times are proposals for the owner to confirm in
// /admin/products. Plates are 96 × 96 mm, so each one fits the M20's 100 × 100 mm engraving area.

import type { ArtworkKey, CUSTOM_ARTWORK } from "./artwork-url";
import { artOuterMm } from "./blank-geometry";
import type { CatalogProduct, Material } from "./types";

const ron = (lei: number) => Math.round(lei * 100);

const PLATE_GRAMS = 118;
const BOARD_GRAMS_PER_CM2 = 0.84;

interface Work {
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  highlights: string[];
  artwork: ArtworkKey | typeof CUSTOM_ARTWORK;
  columns: number;
  rows: number;
  material: Extract<Material, "BRASS" | "COPPER" | "BRONZE">;
  priceRon: number;
  sku: string;
  title: string[];
  sortOrder: number;
  leadTimeDays: number;
  stock: number;
  featured?: boolean;
  occasions?: CatalogProduct["occasions"];
}

const METAL_NAME = { BRASS: "Alamă periată", COPPER: "Cupru periat", BRONZE: "Bronz periat" } as const;
const SWATCH = { BRASS: "#c9a35f", COPPER: "#b8694a", BRONZE: "#8f6a3c" } as const;
/** Extra cost of each metal over brass, per plate. */
const EXTRA_RON = { BRASS: 0, COPPER: 8, BRONZE: 12 } as const;

function work(input: Work): CatalogProduct {
  const { w, h } = artOuterMm(input.columns, input.rows);
  const plates = input.columns * input.rows;
  // The price is that of the metal shown first; the others only ever add to it.
  const metals = (["BRASS", "COPPER", "BRONZE"] as const).filter(
    (metal) => metal === input.material || EXTRA_RON[metal] >= EXTRA_RON[input.material],
  );
  return {
    slug: input.slug,
    branch: "art",
    name: input.name,
    subtitle: input.subtitle,
    description: input.description,
    priceBani: ron(input.priceRon),
    highlights: input.highlights,
    isFeatured: input.featured ?? false,
    sortOrder: input.sortOrder,
    visual: "art-panels",
    sampleEngraving: input.title,
    widthMm: w,
    heightMm: h,
    depthMm: 14,
    weightGrams: Math.round((plates * PLATE_GRAMS + (w * h * BOARD_GRAMS_PER_CM2) / 100) / 10) * 10,
    blankSku: input.sku,
    material: input.material,
    engraveWidthMm: 50,
    engraveHeightMm: 14,
    engraveDepthMm: 0.03,
    recommendedMachine: "M20_OLD_GEN_2",
    engravingMethod: "DIAMOND_DRAG",
    toolRecommendation:
      "Vârf de diamant 120°, fără rotație · linie de 0,03 mm adâncime · o trecere pe fiecare placă, în ordinea numerelor",
    maxCharsPerLine: 26,
    maxLines: 2,
    frontLineHints: ["Titlu sau dedicație (opțional)", "Dată sau semnătură (opțional)"],
    backLineHints: [],
    backEngravingAvailable: false,
    backEngravingPriceBani: 0,
    symbolSets: [],
    artwork: input.artwork,
    panelColumns: input.columns,
    panelRows: input.rows,
    occasions: input.occasions ?? ["casa"],
    stockQuantity: input.stock,
    lowStockThreshold: 2,
    leadTimeDays: input.leadTimeDays,
    variants: metals
      .sort((a, b) => Number(b === input.material) - Number(a === input.material))
      .map((metal) => ({
        name: METAL_NAME[metal],
        material: metal,
        swatch: SWATCH[metal],
        priceDeltaBani: ron((EXTRA_RON[metal] - EXTRA_RON[input.material]) * plates),
        isDefault: metal === input.material,
      })),
    volumeTiers: [],
  };
}

const MOUNTED = "Montat pe panou de stejar închis la culoare, cu agățătoare pe spate";
const CARTEL = "Plăcuță cu titlu sau dedicație, gravată la același atelier";

export const artProducts: CatalogProduct[] = [
  work({
    slug: "tablou-marea-8-placi",
    name: "Tablou Marea, 8 plăci",
    subtitle: "Alamă periată pe stejar, 43,2 × 23,2 cm",
    description:
      "Un țărm pe înserat, desenat numai din linii orizontale. Unde valurile sunt aproape, liniile se strâng; spre orizont se răresc până dispar. Seara, sub o lampă, apa pare că se mișcă atunci când treci prin fața ei.\n\nDesenul continuă peste opt plăci de alamă, montate la 4 mm una de alta.",
    highlights: [
      "Opt plăci de alamă de 96 × 96 mm",
      "Linii trase cu vârf de diamant, fără cerneală și fără print",
      MOUNTED,
      CARTEL,
    ],
    artwork: "marea",
    columns: 4,
    rows: 2,
    material: "BRASS",
    priceRon: 1490,
    sku: "ART-MAREA-4X2",
    title: ["MAREA"],
    sortOrder: 1,
    leadTimeDays: 10,
    stock: 6,
    featured: true,
  }),
  work({
    slug: "tablou-creste-8-placi",
    name: "Tablou Creste, 8 plăci",
    subtitle: "Bronz periat pe stejar, 43,2 × 23,2 cm",
    description:
      "Trei rânduri de munți, fiecare cu altă desime a liniilor. Fețele din umbră sunt hașurate, cele luminate rămân metal curat, așa că lumina camerei hotărăște ce oră e în tablou.\n\nMerge bine deasupra unui șemineu, într-o cabană sau într-un birou de unde nu se văd munții.",
    highlights: ["Opt plăci de bronz de 96 × 96 mm", "Hașuri trase cu vârf de diamant", MOUNTED, CARTEL],
    artwork: "creste",
    columns: 4,
    rows: 2,
    material: "BRONZE",
    priceRon: 1590,
    sku: "ART-CRESTE-4X2",
    title: ["CRESTE"],
    sortOrder: 2,
    leadTimeDays: 10,
    stock: 6,
  }),
  work({
    slug: "tablou-curbe-de-nivel-9-placi",
    name: "Tablou Curbe de nivel, 9 plăci",
    subtitle: "Cupru periat pe stejar, 33,2 × 33,2 cm",
    description:
      "O hartă a unui loc care nu există: curbe de nivel trase una în jurul alteia, ca pe hărțile vechi de munte. De aproape urmărești o singură linie peste trei plăci; de departe vezi relieful.\n\nCuprul se închide la culoare în timp și desenul câștigă contrast.",
    highlights: ["Nouă plăci de cupru de 96 × 96 mm", "Linii continue, trase dintr-o singură trecere", MOUNTED, CARTEL],
    artwork: "nivel",
    columns: 3,
    rows: 3,
    material: "COPPER",
    priceRon: 1690,
    sku: "ART-NIVEL-3X3",
    title: ["CURBE DE NIVEL"],
    sortOrder: 3,
    leadTimeDays: 10,
    stock: 5,
  }),
  work({
    slug: "tablou-bradet-6-placi",
    name: "Tablou Brădet, 6 plăci",
    subtitle: "Alamă periată pe stejar, 33,2 × 23,2 cm",
    description:
      "O pădure de brazi văzută din lateral, cu ceața ridicată până la jumătatea trunchiurilor. Fiecare creangă e o linie separată, așa că pădurea e deasă acolo unde diamantul a trecut de mai multe ori.",
    highlights: ["Șase plăci de alamă de 96 × 96 mm", "Crengi trase una câte una cu vârful de diamant", MOUNTED, CARTEL],
    artwork: "bradet",
    columns: 3,
    rows: 2,
    material: "BRASS",
    priceRon: 1190,
    sku: "ART-BRADET-3X2",
    title: ["BRĂDET"],
    sortOrder: 4,
    leadTimeDays: 8,
    stock: 6,
  }),
  work({
    slug: "tablou-eclipsa-4-placi",
    name: "Tablou Eclipsă, 4 plăci",
    subtitle: "Bronz periat pe stejar, 23,2 × 23,2 cm",
    description:
      "Soarele rămas subțire după Lună, cu razele trase drept din margine spre întuneric. Cercul cade exact la întâlnirea celor patru plăci.",
    highlights: ["Patru plăci de bronz de 96 × 96 mm", "Raze radiale trase cu vârf de diamant", MOUNTED, CARTEL],
    artwork: "eclipsa",
    columns: 2,
    rows: 2,
    material: "BRONZE",
    priceRon: 890,
    sku: "ART-ECLIPSA-2X2",
    title: ["ECLIPSĂ"],
    sortOrder: 5,
    leadTimeDays: 7,
    stock: 8,
  }),
  work({
    slug: "tablou-feriga-3-placi",
    name: "Tablou Ferigă, 3 plăci",
    subtitle: "Cupru periat pe stejar, 13,2 × 33,2 cm",
    description:
      "O singură frunză de ferigă, desfăcută pe trei plăci așezate pe verticală. Încape pe un perete îngust: între două uși, lângă o oglindă, la capătul unui hol.",
    highlights: ["Trei plăci de cupru de 96 × 96 mm", "Nervuri trase linie cu linie", MOUNTED, CARTEL],
    artwork: "feriga",
    columns: 1,
    rows: 3,
    material: "COPPER",
    priceRon: 690,
    sku: "ART-FERIGA-1X3",
    title: ["FERIGĂ"],
    sortOrder: 6,
    leadTimeDays: 6,
    stock: 8,
  }),
  work({
    slug: "tablou-inele-de-crestere",
    name: "Tablou Inele de creștere",
    subtitle: "Alamă periată pe stejar, 13,2 × 13,2 cm",
    description:
      "Inelele unui trunchi, unul pentru fiecare an. Pe plăcuță poți scrie o vârstă, anul unei case sau anii petrecuți împreună. E cea mai mică lucrare din galerie și stă bine pe un raft.",
    highlights: ["O placă de alamă de 96 × 96 mm", "Inele trase cu vârf de diamant, fiecare cu grosimea ei", MOUNTED, CARTEL],
    artwork: "inele",
    columns: 1,
    rows: 1,
    material: "BRASS",
    priceRon: 349,
    sku: "ART-INELE-1X1",
    title: ["25 DE ANI"],
    sortOrder: 7,
    leadTimeDays: 5,
    stock: 12,
    occasions: ["casa", "nunta-botez"],
  }),
  work({
    slug: "tablou-interferenta-20-placi",
    name: "Tablou Interferență, 20 de plăci",
    subtitle: "Alamă periată pe stejar, 53,2 × 43,2 cm",
    description:
      "Două unde care se întâlnesc pe o suprafață de jumătate de metru. Este cea mai mare lucrare din galerie: douăzeci de plăci, gravate pe rând și așezate la milimetru.\n\nPotrivită pentru o recepție, o sală de ședințe sau peretele principal din living.",
    highlights: ["Douăzeci de plăci de alamă de 96 × 96 mm", "Peste jumătate de metru lățime", MOUNTED, CARTEL],
    artwork: "interferenta",
    columns: 5,
    rows: 4,
    material: "BRASS",
    priceRon: 3290,
    sku: "ART-INTERF-5X4",
    title: ["INTERFERENȚĂ"],
    sortOrder: 8,
    leadTimeDays: 15,
    stock: 2,
  }),
  work({
    slug: "fotografia-ta-pe-4-placi",
    name: "Fotografia ta pe 4 plăci",
    subtitle: "Alamă periată pe stejar, 23,2 × 23,2 cm",
    description:
      "Trimiți o fotografie, un desen sau conturul unui loc, iar noi îl redesenăm din linii și îl gravăm pe patru plăci. Redesenarea este inclusă în preț.\n\nIes bine portretele cu lumină din lateral, casele, siluetele de munți și desenele de copii. Dacă imaginea nu se pretează, îți scriem înainte să începem.",
    highlights: ["Redesenarea din linii este inclusă", "Patru plăci de alamă de 96 × 96 mm", MOUNTED, CARTEL],
    artwork: "comanda",
    columns: 2,
    rows: 2,
    material: "BRASS",
    priceRon: 1190,
    sku: "ART-FOTO-2X2",
    title: ["LA BUNICI", "VARA 1998"],
    sortOrder: 9,
    leadTimeDays: 12,
    stock: 8,
    featured: true,
    occasions: ["casa", "nunta-botez", "memorial"],
  }),
  work({
    slug: "fotografia-ta-pe-o-placa",
    name: "Fotografia ta pe o placă",
    subtitle: "Alamă periată pe stejar, 13,2 × 13,2 cm",
    description:
      "Aceeași muncă, la dimensiune de birou: imaginea ta redesenată din linii și gravată pe o placă de alamă. Bună pentru un chip, un animal, o casă sau un desen de copil.",
    highlights: ["Redesenarea din linii este inclusă", "O placă de alamă de 96 × 96 mm", MOUNTED, CARTEL],
    artwork: "comanda",
    columns: 1,
    rows: 1,
    material: "BRASS",
    priceRon: 490,
    sku: "ART-FOTO-1X1",
    title: ["DESENUL MARIEI"],
    sortOrder: 10,
    leadTimeDays: 9,
    stock: 12,
    occasions: ["casa", "nunta-botez", "memorial", "pentru-el"],
  }),
  work({
    slug: "fotografia-ta-pe-9-placi",
    name: "Fotografia ta pe 9 plăci",
    subtitle: "Alamă periată pe stejar, 33,2 × 33,2 cm",
    description:
      "Pentru o imagine care are nevoie de spațiu: o panoramă, casa familiei, o clădire desenată după planuri. O redesenăm din linii și o împărțim pe nouă plăci, astfel încât îmbinările să nu cadă pe un chip.",
    highlights: ["Redesenarea din linii este inclusă", "Nouă plăci de alamă de 96 × 96 mm", MOUNTED, CARTEL],
    artwork: "comanda",
    columns: 3,
    rows: 3,
    material: "BRASS",
    priceRon: 2190,
    sku: "ART-FOTO-3X3",
    title: ["CASA NOASTRĂ"],
    sortOrder: 11,
    leadTimeDays: 15,
    stock: 4,
  }),
];
