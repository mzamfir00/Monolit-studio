import "server-only";

// Fixed-window rate limit kept in memory, per server process: enough to stop a single visitor from hammering a
// public route, not a defence against a distributed flood (that belongs to the host's firewall).

export function createThrottle(max: number, windowMs: number) {
  const hits = new Map<string, { count: number; since: number }>();
  /** Counts one request; false once the client has used up the window. */
  return function allow(client: string): boolean {
    const now = Date.now();
    if (hits.size > 5000) for (const [key, entry] of hits) if (now - entry.since > windowMs) hits.delete(key);
    const entry = hits.get(client);
    if (!entry || now - entry.since > windowMs) {
      hits.set(client, { count: 1, since: now });
      return true;
    }
    entry.count += 1;
    return entry.count <= max;
  };
}
