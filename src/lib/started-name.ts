// A name typed into the home page's engraver, carried to the product page the visitor continues on.
// It stays in the tab (sessionStorage) and is used once, so a shared link never contains it.

const KEY = "mg-nume";

export function carryName(slug: string, name: string) {
  try {
    if (name.trim()) sessionStorage.setItem(KEY, JSON.stringify({ slug, name: name.trim() }));
    else sessionStorage.removeItem(KEY);
  } catch {
    // Storage can be blocked; the product page then simply starts empty.
  }
}

/** The carried name, if it was typed for this piece. Reading it uses it up. */
export function takeName(slug: string): string | null {
  try {
    const stored = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as { slug?: unknown; name?: unknown } | null;
    if (stored?.slug !== slug || typeof stored.name !== "string") return null;
    sessionStorage.removeItem(KEY);
    return stored.name;
  } catch {
    return null;
  }
}
