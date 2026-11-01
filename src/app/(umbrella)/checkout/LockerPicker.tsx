"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Loader2, MapPin, Search } from "lucide-react";
import { COUNTIES } from "@/lib/checkout";
import type { Locker, LockerSearchResult } from "@/lib/courier/types";
import { cn } from "@/lib/format";

const inputClass =
  "h-12 w-full rounded-branch border border-line-strong bg-bg px-4 text-ink placeholder:text-muted aria-invalid:border-metal-text";

/**
 * Sameday easybox picker: county + free text (locality, street or locker name), searched on the server. The chosen
 * locker travels as `lockerId`; the server confirms it with the courier and uses its address for delivery.
 */
export function LockerPicker({ error, initialCounty }: { error?: string; initialCounty?: string }) {
  const id = useId();
  const [county, setCounty] = useState(initialCounty ?? "");
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<LockerSearchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [selected, setSelected] = useState<Locker | null>(null);
  const request = useRef(0);

  useEffect(() => {
    const text = query.trim();
    if (!county && text.length < 3) {
      setResult(null);
      setMessage(null);
      return;
    }
    const ticket = ++request.current;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ judet: county, q: text });
        const response = await fetch(`/api/lockers?${params}`);
        const body = (await response.json()) as LockerSearchResult & { error?: string };
        if (ticket !== request.current) return;
        if (!response.ok) {
          setResult(null);
          setMessage(body.error ?? "Căutarea nu a reușit.");
        } else {
          setResult(body);
          setMessage(body.lockers.length === 0 ? "Niciun easybox găsit. Încearcă altă localitate sau stradă." : null);
        }
      } catch {
        if (ticket === request.current) setMessage("Căutarea nu a reușit. Verifică conexiunea și încearcă din nou.");
      } finally {
        if (ticket === request.current) setLoading(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [county, query]);

  return (
    <div className="grid gap-4 rounded-branch border border-line bg-raised p-4 sm:p-5">
      <input type="hidden" name="lockerId" value={selected?.id ?? ""} />
      {selected ? (
        <div className="flex flex-wrap items-start justify-between gap-3">
          <p className="flex gap-3 text-sm">
            <MapPin className="mt-0.5 size-5 shrink-0 text-metal" strokeWidth={1.5} aria-hidden="true" />
            <span className="grid gap-0.5">
              <span className="font-medium">{selected.name}</span>
              <span className="text-muted">
                {selected.address}, {selected.city}, jud. {selected.county}
              </span>
              <span className="text-xs text-muted">Primești codul de deschidere prin SMS, pe telefonul de mai sus.</span>
            </span>
          </p>
          <button type="button" onClick={() => setSelected(null)} className="text-sm underline underline-offset-4">
            Schimbă easybox-ul
          </button>
        </div>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <div className="grid gap-1.5">
              <label htmlFor={`${id}-county`} className="text-sm">
                Județ
              </label>
              <select
                id={`${id}-county`}
                value={county}
                onChange={(event) => setCounty(event.target.value)}
                className={inputClass}
              >
                <option value="">Toate județele</option>
                {COUNTIES.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-1.5">
              <label htmlFor={`${id}-query`} className="text-sm">
                Localitate, stradă sau nume easybox
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
                <input
                  id={`${id}-query`}
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") event.preventDefault();
                  }}
                  placeholder="de ex. Floreasca, Mărăști"
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? "lockerId-error" : undefined}
                  className={cn(inputClass, "pl-10")}
                />
              </div>
            </div>
          </div>

          <div aria-live="polite" className="grid gap-2">
            {loading && (
              <p className="flex items-center gap-2 text-sm text-muted">
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Caut easybox-uri…
              </p>
            )}
            {!loading && message && <p className="text-sm text-muted">{message}</p>}
            {!loading && !result && !message && (
              <p className="text-sm text-muted">Alege județul sau scrie localitatea ca să vezi easybox-urile din apropiere.</p>
            )}
            {result?.mock && (
              <p className="text-xs text-muted">
                Listă de test: integrarea Sameday nu este configurată pe acest server, așa că easybox-urile de mai jos nu sunt
                reale.
              </p>
            )}
          </div>

          {result && result.lockers.length > 0 && (
            <ul role="list" aria-label="Easybox-uri găsite" className="grid max-h-80 gap-2 overflow-y-auto pr-1">
              {result.lockers.map((locker) => (
                <li key={locker.id}>
                  <button
                    type="button"
                    onClick={() => setSelected(locker)}
                    className="grid w-full gap-0.5 rounded-branch border border-line bg-bg px-4 py-3 text-left text-sm transition-colors hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <span className="font-medium">{locker.name}</span>
                    <span className="text-muted">
                      {locker.address}, {locker.city}
                      {locker.county !== locker.city && `, jud. ${locker.county}`}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
      {error && (
        <p id="lockerId-error" className="text-sm text-metal-text">
          {error}
        </p>
      )}
    </div>
  );
}
