// What the courier is told about an order's parcel. Pure: shared by checkout (easybox limits) and the AWB.

/** A gift box with engraved pieces: the fixed parameters of every order without a mounted work. */
const PIECES_PARCEL = { weightKg: 0.3, contents: "Accesorii metalice gravate" } as const;

/** Longest side of a mounted work that still fits an easybox drawer once it is boxed with corner protection. */
export const LOCKER_MAX_SIDE_MM = 380;

/** Double-wall box and corner protectors around one mounted work. */
const WORK_PACKING_GRAMS = 400;

interface ParcelItem {
  /** Mounted works are the only pieces too large or too heavy for the standard gift box. */
  isWork: boolean;
  weightGrams: number;
  quantity: number;
}

export function parcelFor(items: ParcelItem[]): { weightKg: number; contents: string } {
  const works = items.filter(({ isWork }) => isWork);
  if (works.length === 0) return PIECES_PARCEL;
  const worksGrams = works.reduce((sum, { weightGrams, quantity }) => sum + (weightGrams + WORK_PACKING_GRAMS) * quantity, 0);
  const pieces = works.length < items.length ? PIECES_PARCEL.weightKg : 0;
  return { weightKg: Math.ceil((worksGrams / 1000 + pieces) * 10) / 10, contents: "Tablouri din metal gravat" };
}

export const fitsLocker = (piece: { artwork: string | null; widthMm: number; heightMm: number }): boolean =>
  !piece.artwork || Math.max(piece.widthMm, piece.heightMm) <= LOCKER_MAX_SIDE_MM;
