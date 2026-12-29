import type { Branch, EngravingMethod, Machine, Material, OrderStatus } from "./types";

export const MATERIAL_LABELS: Record<Material, string> = {
  BRASS: "Alamă masivă",
  STAINLESS_316L: "Inox chirurgical 316L",
  SILVER_925: "Argint 925",
  TITANIUM: "Titan Grad 5",
  LEATHER: "Piele",
  WOOD: "Lemn masiv",
  CERAMIC: "Ceramică",
  COPPER: "Cupru",
  BRONZE: "Bronz",
};

export interface MachineInfo {
  key: Machine;
  label: string;
  shortLabel: string;
  role: string;
  description: string;
  /** Branch whose orders are auto-suggested onto this machine in the production queue. */
  suggestedFor: Branch[];
}

export const MACHINES: Record<Machine, MachineInfo> = {
  M20_NEW_GEN: {
    key: "M20_NEW_GEN",
    label: "Gravograph M20 · Generația nouă",
    shortLabel: "M20 Gen. nouă",
    role: "Micro-gravură de bijuterie",
    description:
      "Cea mai nouă mașină din atelier, rezervată argintului 925, butonilor și bănuților de botez — acolo unde o linie de diamant trebuie să fie perfect egală pe o suprafață de câțiva milimetri.",
    suggestedFor: ["jewelry"],
  },
  M20_OLD_GEN_1: {
    key: "M20_OLD_GEN_1",
    label: "Gravograph M20 · Generația anterioară #1",
    shortLabel: "M20 #1",
    role: "Alamă grea & inox",
    description:
      "Calul de povară al atelierului: medalioane de 3 mm, brichete de alamă, ploști și port-carduri din titan. Aici se frezează adânc și se gravează cu diamantul pe metale dure.",
    suggestedFor: ["pet", "vault"],
  },
  M20_OLD_GEN_2: {
    key: "M20_OLD_GEN_2",
    label: "Gravograph M20 · Generația anterioară #2",
    shortLabel: "M20 #2",
    role: "Serii, plăci de artă & rezervă",
    description:
      "Dedicată seriilor: zeci de brelocuri de cabană identice sau cele douăzeci de plăci ale unui tablou, rulate una după alta cu aceeași sculă. Preia și comenzile urgente când celelalte două sunt ocupate.",
    suggestedFor: ["corporate", "art"],
  },
};

/**
 * Largest area an M20 engraves without moving the piece, per side. Anything bigger has to be split into plates
 * (Maison Burin) or repositioned by hand; the product editor warns above it.
 */
/** Largest arrangement of plates the shop offers in one direction. */
export const MAX_PANELS_PER_SIDE = 6;

export const M20_ENGRAVE_LIMIT_MM = 100;

export const MACHINE_ORDER: Machine[] = ["M20_NEW_GEN", "M20_OLD_GEN_1", "M20_OLD_GEN_2"];

/** Machine suggested for a branch — the fallback when an order line's product no longer exists. */
export function machineForBranch(branch: Branch): Machine {
  return MACHINE_ORDER.find((machine) => MACHINES[machine].suggestedFor.includes(branch)) ?? "M20_OLD_GEN_2";
}

export interface MethodInfo {
  key: EngravingMethod;
  label: string;
  shortLabel: string;
  summary: string;
  depthNote: string;
}

export const ENGRAVING_METHODS: Record<EngravingMethod, MethodInfo> = {
  DIAMOND_DRAG: {
    key: "DIAMOND_DRAG",
    label: "Gravură cu diamant prin tragere",
    shortLabel: "Diamant",
    summary:
      "Un vârf de diamant, apăsat cu o presiune calibrată, comprimă metalul fără să îndepărteze material. Rezultă o linie fină și strălucitoare, care prinde lumina — un efect pe care laserul nu îl poate reproduce.",
    depthNote: "≈ 0,03–0,05 mm, linie lucioasă",
  },
  ROTARY_MILLING: {
    key: "ROTARY_MILLING",
    label: "Frezare rotativă adâncă",
    shortLabel: "Frezare rotativă",
    summary:
      "O freză din carbură, la turație înaltă, sculptează un canal real în metal. Gravura se simte sub deget, rezistă frecării zilnice și poate fi umplută cu vopsea sau patinată.",
    depthNote: "0,20–0,40 mm, canal tactil",
  },
};

/**
 * Production workflow. `label` is the workshop's own name for the station (admin queue); `customer` is how the same
 * station reads to the person waiting for the piece (home page, order tracking).
 */
export const WORKFLOW_STEPS = [
  {
    status: "PAID_NEW",
    label: "Plătită — Nouă",
    customer: "Comanda e plătită",
    detail: "Plata cu cardul e confirmată, iar comanda intră la rând în atelier.",
  },
  {
    status: "ASSIGNED_TO_M20",
    label: "Alocată pe mașină",
    customer: "Pregătim piesa",
    detail: "Alegem semifabricatul și mașina M20 potrivită metalului.",
  },
  {
    status: "ENGRAVING",
    label: "În gravare",
    customer: "Se gravează",
    detail: "Textul tău, așezat la milimetru, este tăiat în metal.",
  },
  {
    status: "FINISHING_ULTRASONIC",
    label: "Curățare cu ultrasunete",
    customer: "Se curăță și se lustruiește",
    detail: "Baia cu ultrasunete scoate orice urmă de așchie; urmează lustruirea manuală.",
  },
  {
    status: "PACKAGING",
    label: "Ambalare premium",
    customer: "Se ambalează",
    detail: "Verificare finală sub lupă, apoi cutia de atelier.",
  },
  {
    status: "SHIPPED",
    label: "Expediată + AWB",
    customer: "E pe drum",
    detail: "Coletul pleacă din atelier, iar tu primești numărul AWB pe e-mail.",
  },
] as const;

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "În așteptarea plății",
  ...(Object.fromEntries(WORKFLOW_STEPS.map((step) => [step.status, step.label])) as Record<
    (typeof WORKFLOW_STEPS)[number]["status"],
    string
  >),
  CANCELLED: "Anulată",
};

/** Order status in the customer's words, for pages and lists they see. */
export const CUSTOMER_STATUS_LABELS: Record<OrderStatus, string> = {
  ...ORDER_STATUS_LABELS,
  ...(Object.fromEntries(WORKFLOW_STEPS.map((step) => [step.status, step.customer])) as Partial<Record<OrderStatus, string>>),
};
