import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, type Prisma } from "../src/generated/prisma/client";
import { coreProducts, products } from "../src/lib/seed-data";
import { artProducts } from "../src/lib/seed-data-art";
import { giftProducts } from "../src/lib/seed-data-gifts";
import type { CatalogProduct } from "../src/lib/types";

const connectionString = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is not set — copy .env.example to .env.");

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

// The admin portal owns the catalogue once it is loaded: by default the seed only adds missing products.
// `npm run db:seed -- --reset` rewrites the seed products (prices, stock, finishes) from the dataset.
const reset = process.argv.includes("--reset");
// Deploy builds (`--deploy`) load everything into an empty database. In one that already has products they only
// apply the batches below, each exactly once, so products edited or deleted in the admin stay that way.
const deploy = process.argv.includes("--deploy") || process.argv.includes("--if-empty");

// Silver pieces whose metal costs about as much as their starter price, or more. They start hidden: the owner
// sets the price from a supplier's quote in /admin/products, then switches them on.
const AWAITING_QUOTE = ["lingurita-botez-argint-925", "moneda-aniversara-argint-925", "pahar-botez-argint-925"];

type Tx = Prisma.TransactionClient;

/** Upserts the product by slug, then rebuilds its variants and tiers from the dataset. */
async function writeProduct(tx: Tx, { variants, volumeTiers, ...product }: CatalogProduct) {
  const { id } = await tx.product.upsert({
    where: { slug: product.slug },
    create: { ...product, isActive: !AWAITING_QUOTE.includes(product.slug) },
    update: product,
  });
  await tx.productVariant.deleteMany({ where: { productId: id } });
  await tx.volumeTier.deleteMany({ where: { productId: id } });
  await tx.productVariant.createMany({
    data: variants.map((variant, sortOrder) => ({ ...variant, sortOrder, productId: id })),
  });
  if (volumeTiers.length > 0) {
    await tx.volumeTier.createMany({ data: volumeTiers.map((tier) => ({ ...tier, productId: id })) });
  }
  console.log(`✓ ${product.branch.padEnd(9)} ${product.blankSku.padEnd(18)} ${product.name}`);
}

/** Adds products to a live catalogue, skipping any whose address or blank code is already taken. */
async function addProducts(tx: Tx, additions: CatalogProduct[]) {
  const taken = await tx.product.findMany({
    where: {
      OR: [{ slug: { in: additions.map(({ slug }) => slug) } }, { blankSku: { in: additions.map(({ blankSku }) => blankSku) } }],
    },
    select: { slug: true, blankSku: true },
  });
  for (const product of additions) {
    if (taken.some((row) => row.slug === product.slug || row.blankSku === product.blankSku)) {
      console.log(`- ${product.slug}: already in the catalogue, kept`);
    } else await writeProduct(tx, product);
  }
}

/** One-time changes to catalogues that are already live. Never edit or reuse an id that has shipped. */
const BATCHES: Array<{ id: string; apply: (tx: Tx) => Promise<void> }> = [
  {
    id: "2026-12-arta-si-cadouri",
    async apply(tx) {
      await addProducts(tx, [...artProducts, ...giftProducts]);
      // Gift pages list the original pieces too.
      for (const { slug, occasions } of coreProducts) {
        await tx.product.updateMany({ where: { slug, occasions: { isEmpty: true } }, data: { occasions } });
      }
      // Two starter pieces had engraving areas wider than the M20's 100 × 100 mm. Corrected only where the
      // owner has not changed them; past orders keep the size they were sold with (OrderItem.blankSpec).
      const oversized = [
        { slug: "placheta-onoare-soclu-nuc", engraveWidthMm: 130, engraveHeightMm: 80 },
        { slug: "placuta-nominala-birou-alama", engraveWidthMm: 180, engraveHeightMm: 36 },
      ];
      for (const was of oversized) {
        const now = coreProducts.find(({ slug }) => slug === was.slug)!;
        await tx.product.updateMany({
          where: was,
          data: { engraveWidthMm: now.engraveWidthMm, engraveHeightMm: now.engraveHeightMm },
        });
      }
    },
  },
  {
    id: "2026-12-argint-fara-oferta",
    async apply(tx) {
      const { count } = await tx.product.updateMany({
        where: { slug: { in: AWAITING_QUOTE }, isActive: true },
        data: { isActive: false },
      });
      console.log(`Hid ${count} silver products until their prices are confirmed.`);
    },
  },
];

const markApplied = (tx: Tx, id: string) => tx.seedBatch.create({ data: { id } });

async function main() {
  if (deploy && (await prisma.product.count()) > 0) {
    const applied = new Set((await prisma.seedBatch.findMany({ select: { id: true } })).map(({ id }) => id));
    const pending = BATCHES.filter(({ id }) => !applied.has(id));
    for (const batch of pending) {
      await prisma.$transaction(
        async (tx) => {
          // First, so a second build running at the same time fails here instead of adding everything twice.
          await markApplied(tx, batch.id);
          await batch.apply(tx);
        },
        { timeout: 60_000 },
      );
      console.log(`Applied catalogue batch ${batch.id}.`);
    }
    if (pending.length === 0) console.log("Catalogue already loaded; seed skipped.");
    return;
  }

  const existing = new Set((await prisma.product.findMany({ select: { slug: true } })).map(({ slug }) => slug));
  const wanted = reset ? products : products.filter(({ slug }) => !existing.has(slug));
  for (const product of wanted) await prisma.$transaction((tx) => writeProduct(tx, product));
  // The full dataset already contains every batch.
  await prisma.seedBatch.createMany({ data: BATCHES.map(({ id }) => ({ id })), skipDuplicates: true });
  const kept = products.length - wanted.length;
  console.log(`Seeded ${wanted.length} products${kept ? `, kept ${kept} existing (use --reset to overwrite them)` : ""}.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
