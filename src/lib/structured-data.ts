// schema.org JSON-LD for search engines: the business, each atelier's collection and every product offer.

import { ATELIERS } from "./branches";
import { SHIPPING_METHODS, shippingFor } from "./pricing";
import { formatRon } from "./format";
import { BRAND_NAME } from "./brand";
import { absoluteUrl, clampDescription } from "./site";
import { occasionHref, type Occasion } from "./occasions";
import { BRANCHES, type Branch, type CatalogProduct } from "./types";
import { ENGRAVING_METHODS, MATERIAL_LABELS } from "./workshop";

type Json = Record<string, unknown>;

const CONTEXT = "https://schema.org";
const ron = (bani: number) => (bani / 100).toFixed(2);

export const productPath = (product: CatalogProduct) => `${ATELIERS[product.branch].href}/produs/${product.slug}`;

/** Search-result description: what it is, how it is engraved, price and lead time. */
export function productMetaDescription(product: CatalogProduct): string {
  const method = ENGRAVING_METHODS[product.engravingMethod].label.toLowerCase();
  const label = MATERIAL_LABELS[product.material];
  const material = `${label[0].toLowerCase()}${label.slice(1)}`; // "Inox chirurgical 316L" → "inox chirurgical 316L"
  const sides = product.backEngravingAvailable ? ", față și verso" : "";
  return clampDescription(
    `${product.subtitle}. ${method[0].toUpperCase()}${method.slice(1)} pe ${material}${sides}. ${formatRon(product.priceBani)} · gata în ${product.leadTimeDays} zile lucrătoare.`,
  );
}

/** The seller as configured in the environment (src/lib/server/company.ts). */
export interface SellerIdentity {
  brand: string;
  legalName: string;
  cui: string;
  address: string;
  city: string;
  county: string;
  postalCode: string | null;
  email: string;
  phone: string;
  complete: boolean;
  geo: { latitude: number; longitude: number } | null;
}

/**
 * The business, on every page (root layout). It becomes a LocalBusiness (the Bucharest atelier, with address,
 * coordinates and contact) only once the company identity and COMPANY_LATITUDE / COMPANY_LONGITUDE are configured;
 * an invented address would mislead both customers and Google.
 */
export function organizationLd(seller: SellerIdentity): Json {
  const local = seller.complete && seller.geo;
  return {
    "@context": CONTEXT,
    "@type": local ? ["Organization", "LocalBusiness"] : "Organization",
    "@id": absoluteUrl("/#organizatie"),
    name: seller.brand,
    alternateName: BRAND_NAME,
    url: absoluteUrl("/"),
    logo: absoluteUrl("/icon.svg"),
    image: absoluteUrl("/opengraph-image"),
    description: ATELIERS.umbrella.seoDescription,
    areaServed: { "@type": "Country", name: "România" },
    brand: [
      { "@type": "Brand", name: seller.brand },
      ...BRANCHES.map((branch) => ({
        "@type": "Brand",
        name: ATELIERS[branch].name,
        url: absoluteUrl(ATELIERS[branch].href),
      })),
    ],
    ...(seller.complete && {
      legalName: seller.legalName,
      vatID: seller.cui,
      email: seller.email,
      telephone: seller.phone,
      address: {
        "@type": "PostalAddress",
        streetAddress: seller.address,
        addressLocality: seller.city,
        addressRegion: seller.county,
        ...(seller.postalCode && { postalCode: seller.postalCode }),
        addressCountry: "RO",
      },
    }),
    ...(local && {
      geo: { "@type": "GeoCoordinates", latitude: seller.geo!.latitude, longitude: seller.geo!.longitude },
      priceRange: "RON",
      currenciesAccepted: "RON",
      paymentAccepted: "Card",
    }),
  };
}

export function websiteLd(): Json {
  return {
    "@context": CONTEXT,
    "@type": "WebSite",
    name: BRAND_NAME,
    url: absoluteUrl("/"),
    inLanguage: "ro-RO",
    publisher: { "@id": absoluteUrl("/#organizatie") },
  };
}

export function breadcrumbLd(trail: Array<[name: string, path: string]>): Json {
  return {
    "@context": CONTEXT,
    "@type": "BreadcrumbList",
    itemListElement: trail.map(([name, path], index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: absoluteUrl(path),
    })),
  };
}

const itemList = (products: CatalogProduct[]): Json => ({
  "@type": "ItemList",
  numberOfItems: products.length,
  itemListElement: products.map((product, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: product.name,
    url: absoluteUrl(productPath(product)),
  })),
});

/** The atelier's collection page with its products in display order. */
export function collectionLd(branch: Branch, products: CatalogProduct[]): Json {
  const atelier = ATELIERS[branch];
  return {
    "@context": CONTEXT,
    "@type": "CollectionPage",
    name: `${atelier.seoTitle} · ${atelier.name}`,
    description: atelier.seoDescription,
    url: absoluteUrl(atelier.href),
    inLanguage: "ro-RO",
    isPartOf: { "@type": "WebSite", name: BRAND_NAME, url: absoluteUrl("/") },
    mainEntity: itemList(products),
  };
}

/** A gift page: pieces from several ateliers gathered by occasion. */
export function occasionLd(occasion: Occasion, products: CatalogProduct[]): Json {
  return {
    "@context": CONTEXT,
    "@type": "CollectionPage",
    name: occasion.seoTitle,
    description: occasion.seoDescription,
    url: absoluteUrl(occasionHref(occasion.key)),
    inLanguage: "ro-RO",
    isPartOf: { "@type": "WebSite", name: BRAND_NAME, url: absoluteUrl("/") },
    mainEntity: itemList(products),
  };
}

/** Offers are re-priced from the catalogue on every visit; the stated validity is one year ahead. */
function priceValidUntil(): string {
  const date = new Date();
  date.setFullYear(date.getFullYear() + 1);
  return date.toISOString().slice(0, 10);
}

/**
 * Product with its offer. Engraved pieces are made to order, so returns are not accepted
 * (OUG 34/2014 excepts personalised goods); shipping lists both checkout methods (courier and Sameday easybox,
 * free from 500 RON), with the workshop lead time as handling time.
 *
 * No AggregateRating: there is no review system yet, and ratings that customers did not give are both against
 * Google's rules and a misleading commercial practice. Add it here from real reviews only.
 */
export function productLd(product: CatalogProduct, brand: string): Json {
  const atelier = ATELIERS[product.branch];
  const url = absoluteUrl(productPath(product));
  const size = (value: number, unitCode: string) => ({ "@type": "QuantitativeValue", value, unitCode });
  return {
    "@context": CONTEXT,
    "@type": "Product",
    name: product.name,
    description: product.description,
    sku: product.blankSku,
    url,
    image: [absoluteUrl(`${productPath(product)}/opengraph-image`)],
    brand: { "@type": "Brand", name: brand },
    category: `${atelier.name} · ${atelier.category}`,
    material: MATERIAL_LABELS[product.material],
    width: size(product.widthMm, "MMT"),
    height: size(product.heightMm, "MMT"),
    depth: size(product.depthMm, "MMT"),
    weight: size(product.weightGrams, "GRM"),
    additionalProperty: [
      { "@type": "PropertyValue", name: "Tehnică de gravare", value: ENGRAVING_METHODS[product.engravingMethod].label },
      {
        "@type": "PropertyValue",
        name: "Zonă de gravură",
        value: `${product.engraveWidthMm} × ${product.engraveHeightMm} mm`,
      },
    ],
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "RON",
      price: ron(product.priceBani),
      priceValidUntil: priceValidUntil(),
      availability: product.stockQuantity > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@id": absoluteUrl("/#organizatie") },
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: "RO",
        returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted",
      },
      shippingDetails: (["COURIER_STANDARD", "LOCKER_EASYBOX"] as const).map((method) => ({
        "@type": "OfferShippingDetails",
        shippingLabel: SHIPPING_METHODS[method].label,
        shippingRate: { "@type": "MonetaryAmount", value: ron(shippingFor(product.priceBani, method)), currency: "RON" },
        shippingDestination: { "@type": "DefinedRegion", addressCountry: "RO" },
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          handlingTime: { "@type": "QuantitativeValue", minValue: 1, maxValue: product.leadTimeDays, unitCode: "DAY" },
          transitTime: { "@type": "QuantitativeValue", minValue: 1, maxValue: 2, unitCode: "DAY" },
        },
      })),
    },
  };
}
