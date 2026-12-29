"use client";

import Link from "next/link";
import { useState, useTransition, type FormEvent, type InputHTMLAttributes, type ReactNode } from "react";
import { Box, Building2, CircleUserRound, CreditCard, FlaskConical, Loader2, Lock, ShoppingBag, Truck, User } from "lucide-react";
import { EngravingDetails } from "@/components/engraving/EngravingDetails";
import { PASSWORD_MIN } from "@/lib/account";
import { getAddon } from "@/lib/addons";
import { BRANCHES } from "@/lib/types";
import { ATELIERS } from "@/lib/branches";
import { COUNTIES, type CheckoutErrors, type CheckoutField, type CustomerType } from "@/lib/checkout";
import { cn, formatRon } from "@/lib/format";
import { FREE_SHIPPING_FROM_BANI, SHIPPING_METHODS, shippingFor } from "@/lib/pricing";
import type { ShippingMethod } from "@/lib/types";
import { cartSubtotal, lineQuote, useCartStore, useHydrated } from "@/store/useCartStore";
import { placeOrder, type CheckoutState } from "./actions";
import { LockerPicker } from "./LockerPicker";

const inputClass =
  "h-12 w-full rounded-branch border border-line-strong bg-bg px-4 text-ink placeholder:text-muted aria-invalid:border-metal-text";

function Field({
  name,
  label,
  error,
  hint,
  className,
  ...props
}: { name: CheckoutField; label: string; error?: string; hint?: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className={cn("grid content-start gap-1.5", className)}>
      <label htmlFor={name} className="text-sm">
        {label}
      </label>
      <input
        id={name}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name}-error` : hint ? `${name}-hint` : undefined}
        className={inputClass}
        {...props}
      />
      {error ? (
        <p id={`${name}-error`} className="text-sm text-metal-text">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${name}-hint`} className="text-xs text-muted">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

function CountySelect({
  name,
  error,
  autoComplete,
  defaultValue = "",
}: {
  name: CheckoutField;
  error?: string;
  autoComplete: string;
  defaultValue?: string;
}) {
  return (
    <div className="grid content-start gap-1.5">
      <label htmlFor={name} className="text-sm">
        Județ
      </label>
      <select
        id={name}
        name={name}
        required
        defaultValue={defaultValue}
        autoComplete={autoComplete}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name}-error` : undefined}
        className={inputClass}
      >
        <option value="" disabled>
          Alege județul
        </option>
        {COUNTIES.map((county) => (
          <option key={county} value={county}>
            {county}
          </option>
        ))}
      </select>
      {error && (
        <p id={`${name}-error`} className="text-sm text-metal-text">
          {error}
        </p>
      )}
    </div>
  );
}

function Section({ index, title, children }: { index: number; title: string; children: ReactNode }) {
  const id = `checkout-step-${index}`;
  return (
    <fieldset aria-labelledby={id} className="grid gap-5 border-t border-line pt-8">
      <div className="flex items-baseline gap-4">
        <span aria-hidden="true" className="font-mono text-xs text-metal-text">
          {String(index).padStart(2, "0")}
        </span>
        <h2 id={id} className="display text-2xl">
          {title}
        </h2>
      </div>
      {children}
    </fieldset>
  );
}

function AddressFields({
  prefix,
  errors,
  nameLabel,
  addressLabel,
  defaults,
}: {
  prefix: "billing" | "shipping";
  errors: CheckoutErrors;
  nameLabel: string;
  addressLabel: string;
  /** Prefill from the signed-in customer's saved details. */
  defaults?: Partial<Record<"name" | "address" | "city" | "county" | "postalCode", string>>;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field
        name={`${prefix}Name`}
        label={nameLabel}
        autoComplete={`${prefix} name`}
        required
        defaultValue={defaults?.name}
        error={errors[`${prefix}Name`]}
        className="sm:col-span-2"
      />
      <Field
        name={`${prefix}Address`}
        label={addressLabel}
        placeholder="Strada, numărul, bloc, scară, apartament"
        autoComplete={`${prefix} street-address`}
        required
        defaultValue={defaults?.address}
        error={errors[`${prefix}Address`]}
        className="sm:col-span-2"
      />
      <Field
        name={`${prefix}City`}
        label="Localitate"
        autoComplete={`${prefix} address-level2`}
        required
        defaultValue={defaults?.city}
        error={errors[`${prefix}City`]}
      />
      <CountySelect
        name={`${prefix}County`}
        autoComplete={`${prefix} address-level1`}
        defaultValue={defaults?.county}
        error={errors[`${prefix}County`]}
      />
      <Field
        name={`${prefix}PostalCode`}
        label="Cod poștal"
        inputMode="numeric"
        pattern="\d{6}"
        maxLength={6}
        autoComplete={`${prefix} postal-code`}
        required
        defaultValue={defaults?.postalCode}
        error={errors[`${prefix}PostalCode`]}
      />
    </div>
  );
}

/** Sets a field the way typing would, so error-clearing and the form state follow. */
function fillField(id: string, value: string) {
  const field = document.getElementById(id) as HTMLInputElement | HTMLSelectElement | null;
  if (!field || !value) return;
  field.value = value;
  field.dispatchEvent(new Event("input", { bubbles: true }));
}

/** "Verifică CUI": fills the company and its registered address from ANAF's public register. */
function CuiLookup() {
  const [status, setStatus] = useState<{ tone: "info" | "error"; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  async function lookup() {
    const cui = (document.getElementById("companyCui") as HTMLInputElement | null)?.value.trim() ?? "";
    if (!cui) {
      setStatus({ tone: "error", text: "Scrie mai întâi CUI-ul firmei." });
      return;
    }
    setLoading(true);
    setStatus(null);
    try {
      const response = await fetch(`/api/anaf/lookup?cui=${encodeURIComponent(cui)}`);
      const result = (await response.json()) as {
        error?: string;
        company?: {
          name: string;
          regCom: string;
          address: string;
          city: string;
          county: string;
          postalCode: string;
          vatPayer: boolean;
          active: boolean;
          mock?: boolean;
        };
      };
      if (!result.company) {
        setStatus({ tone: "error", text: result.error ?? "Nu am găsit firma." });
        return;
      }
      const company = result.company;
      fillField("companyName", company.name);
      fillField("companyRegCom", company.regCom);
      fillField("billingAddress", company.address);
      fillField("billingCity", company.city);
      fillField("billingCounty", company.county);
      fillField("billingPostalCode", company.postalCode);
      setStatus({
        tone: company.active ? "info" : "error",
        text: [
          `Completat din ANAF: ${company.name}`,
          company.vatPayer ? "plătitor de TVA" : "neplătitor de TVA",
          company.active ? null : "atenție: firma figurează radiată sau inactivă",
          company.mock ? "date de test" : null,
        ]
          .filter(Boolean)
          .join(" · "),
      });
    } catch {
      setStatus({ tone: "error", text: "Verificarea nu a reușit. Completează datele manual." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-1.5">
      <button type="button" onClick={lookup} disabled={loading} className="btn btn-ghost min-h-10 w-fit px-4 disabled:opacity-60">
        {loading && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
        Verifică CUI
      </button>
      <p role="status" className={cn("text-xs", status?.tone === "error" ? "text-metal-text" : "text-muted")}>
        {status?.text}
      </p>
    </div>
  );
}

/** Saved details of the signed-in customer, used to prefill the form. */
export interface CheckoutAccount {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  county: string;
  postalCode: string;
}

export function CheckoutForm({
  account,
  stripeEnabled,
  simulationEnabled,
  lockersEnabled,
  courierOnlySlugs,
  cancelledOrder,
}: {
  account: CheckoutAccount | null;
  stripeEnabled: boolean;
  simulationEnabled: boolean;
  lockersEnabled: boolean;
  /** Works too large for an easybox drawer. */
  courierOnlySlugs: string[];
  cancelledOrder: string | null;
}) {
  const hydrated = useHydrated();
  const items = useCartStore((state) => state.items);
  const addons = useCartStore((state) => state.addons);
  const openCart = useCartStore((state) => state.open);
  const reprice = useCartStore((state) => state.reprice);
  const [chosenMethod, setShippingMethod] = useState<ShippingMethod>("COURIER_STANDARD");
  const [customerType, setCustomerType] = useState<CustomerType>("INDIVIDUAL");
  const [sameShipping, setSameShipping] = useState(true);
  const [createAccount, setCreateAccount] = useState(false);
  const [state, setState] = useState<CheckoutState>({});
  const [pending, startTransition] = useTransition();
  const [intent, setIntent] = useState<"stripe" | "simulate" | null>(null);

  const courierOnly = items.find(({ slug }) => courierOnlySlugs.includes(slug));
  const shippingMethod = courierOnly ? "COURIER_STANDARD" : chosenMethod;
  const subtotal = cartSubtotal(items, addons);
  const shipping = shippingFor(subtotal, shippingMethod);
  const addonLines = Object.entries(addons).flatMap(([code, quantity]) => {
    const addon = getAddon(code);
    return addon && quantity ? [{ addon, quantity }] : [];
  });
  const locker = shippingMethod === "LOCKER_EASYBOX";
  const total = subtotal + shipping;
  const errors = state.errors ?? {};
  const company = customerType === "COMPANY";

  /** A field's server error disappears as soon as the customer edits that field. */
  function clearFieldError(event: FormEvent<HTMLFormElement>) {
    const name = (event.target as HTMLInputElement).name as CheckoutField;
    if (state.errors?.[name]) setState((previous) => ({ ...previous, errors: { ...previous.errors, [name]: undefined } }));
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const formData = new FormData(event.currentTarget, submitter);
    setIntent(submitter?.value === "simulate" ? "simulate" : "stripe");
    startTransition(async () => {
      const result = await placeOrder(formData);
      if (!result) return;
      if (result.redirectUrl) {
        window.location.assign(result.redirectUrl);
        return;
      }
      if (result.repriced) reprice(result.repriced);
      setState(result);
      requestAnimationFrame(() => {
        const invalid = document.querySelector<HTMLElement>('[aria-invalid="true"]');
        (invalid ?? document.getElementById("checkout-error"))?.scrollIntoView({ behavior: "smooth", block: "center" });
        invalid?.focus({ preventScroll: true });
      });
    });
  }

  if (!hydrated) {
    return <div className="mx-auto min-h-[60vh] max-w-7xl px-4 py-14 sm:px-6" aria-busy="true" />;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      <header className="grid max-w-2xl gap-3">
        <p className="eyebrow text-metal-text">Finalizarea comenzii</p>
        <h1 className="display text-h2">Comanda ta</h1>
        <p className="text-muted">
          Piesele se gravează după confirmarea plății, pe mașina M20 potrivită fiecărui metal. Vei putea urmări live fiecare etapă
          din atelier.
        </p>
      </header>

      {cancelledOrder && (
        <p role="status" className="mt-8 rounded-branch border border-line bg-surface px-5 py-4 text-sm">
          Plata pentru comanda <span className="font-mono">{cancelledOrder}</span> a fost anulată. Coșul tău este păstrat — poți
          încerca din nou oricând.
        </p>
      )}

      {items.length === 0 ? (
        <div className="mt-12 grid max-w-xl gap-6 rounded-branch-lg border border-line bg-surface p-8">
          <ShoppingBag className="size-8 text-metal" strokeWidth={1.25} aria-hidden="true" />
          <p>Coșul tău este gol. Alege o piesă și configureaz-o înainte de a finaliza comanda.</p>
          <div className="flex flex-wrap gap-2">
            {BRANCHES.map((branch) => (
              <Link key={branch} href={ATELIERS[branch].href} className="btn btn-ghost">
                {ATELIERS[branch].shortName}
              </Link>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-14">
          <form onSubmit={onSubmit} onInput={clearFieldError} className="grid content-start gap-10">
            <input
              type="hidden"
              name="cart"
              value={JSON.stringify(items.map(({ slug, quantity, engraving }) => ({ slug, quantity, engraving })))}
            />
            <input type="hidden" name="addons" value={JSON.stringify(addons)} />
            <input type="hidden" name="expectedTotal" value={total} />

            <Section index={1} title="Date de contact">
              {account ? (
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-branch border border-line bg-surface px-4 py-3 text-sm">
                  <CircleUserRound className="size-4 text-metal" aria-hidden="true" />
                  <span>
                    Comanzi din contul <span className="font-medium">{account.email}</span>: datele tale sunt completate, iar
                    comanda va apărea în{" "}
                    <Link href="/contul-meu/comenzi" className="underline underline-offset-4">
                      Comenzile mele
                    </Link>
                    .
                  </span>
                </p>
              ) : (
                <p className="text-sm text-muted">
                  Ai deja cont?{" "}
                  <Link href="/autentificare?next=/checkout" className="font-medium text-ink underline underline-offset-4">
                    Autentifică-te
                  </Link>{" "}
                  și completăm noi datele.
                </p>
              )}
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  name="email"
                  label="E-mail"
                  type="email"
                  autoComplete="email"
                  required
                  defaultValue={account?.email}
                  error={errors.email}
                  hint="Pentru confirmarea comenzii și AWB."
                />
                <Field
                  name="phone"
                  label="Telefon"
                  type="tel"
                  autoComplete="tel"
                  placeholder="07xx xxx xxx"
                  required
                  defaultValue={account?.phone}
                  error={errors.phone}
                  hint="Pentru curier."
                />
              </div>
              {!account && (
                <div className="grid gap-4 rounded-branch border border-line bg-raised p-4 sm:p-5">
                  <label className="flex cursor-pointer items-start gap-3 text-sm">
                    <input
                      type="checkbox"
                      name="createAccount"
                      checked={createAccount}
                      onChange={(event) => setCreateAccount(event.target.checked)}
                      className="mt-0.5 size-5 shrink-0 accent-[var(--b-accent)]"
                    />
                    <span className="grid gap-0.5">
                      <span className="font-medium">Vreau să creez un cont pentru a urmări gravura și livrarea</span>
                      <span className="text-muted">
                        Comanda apare în contul tău, iar datele se completează singure data viitoare.
                      </span>
                    </span>
                  </label>
                  {createAccount && (
                    <Field
                      name="accountPassword"
                      label="Alege o parolă"
                      type="password"
                      autoComplete="new-password"
                      minLength={PASSWORD_MIN}
                      required
                      error={errors.accountPassword}
                      hint={`Minimum ${PASSWORD_MIN} caractere. Contul se creează odată cu comanda.`}
                    />
                  )}
                </div>
              )}
            </Section>

            <Section index={2} title="Facturare">
              <div role="radiogroup" aria-label="Tip client" className="grid gap-2 sm:grid-cols-2">
                {(
                  [
                    ["INDIVIDUAL", "Persoană fizică", "Factură pe numele tău", User],
                    ["COMPANY", "Persoană juridică", "Factură pe firmă, cu CUI", Building2],
                  ] as const
                ).map(([value, label, detail, Icon]) => (
                  <label
                    key={value}
                    className="flex cursor-pointer items-center gap-3 rounded-branch border border-line bg-bg px-4 py-3 transition-colors hover:border-line-strong has-checked:border-ink has-checked:bg-surface has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
                  >
                    <input
                      type="radio"
                      name="customerType"
                      value={value}
                      checked={customerType === value}
                      onChange={() => setCustomerType(value)}
                      className="sr-only"
                    />
                    <Icon className="size-5 shrink-0 text-metal" strokeWidth={1.5} aria-hidden="true" />
                    <span className="grid">
                      <span className="font-medium">{label}</span>
                      <span className="text-xs text-muted">{detail}</span>
                    </span>
                  </label>
                ))}
              </div>

              {company && (
                <div className="grid gap-4 rounded-branch border border-line bg-raised p-4 sm:grid-cols-2 sm:p-5">
                  <Field
                    name="companyName"
                    label="Denumirea firmei"
                    autoComplete="organization"
                    required
                    error={errors.companyName}
                    className="sm:col-span-2"
                  />
                  <div className="grid content-start gap-2">
                    <Field
                      name="companyCui"
                      label="CUI / CIF"
                      placeholder="RO12345678"
                      autoCapitalize="characters"
                      required
                      error={errors.companyCui}
                    />
                    <CuiLookup />
                  </div>
                  <Field
                    name="companyRegCom"
                    label="Nr. Reg. Com."
                    placeholder="J40/1234/2020"
                    autoCapitalize="characters"
                    required
                    error={errors.companyRegCom}
                  />
                </div>
              )}

              <AddressFields
                prefix="billing"
                errors={errors}
                nameLabel={company ? "Persoană de contact" : "Nume și prenume"}
                addressLabel={company ? "Sediul social" : "Adresa de facturare"}
                defaults={
                  account
                    ? {
                        name: account.name,
                        address: account.address,
                        city: account.city,
                        county: account.county,
                        postalCode: account.postalCode,
                      }
                    : undefined
                }
              />
            </Section>

            <Section index={3} title="Livrare">
              <div role="radiogroup" aria-label="Metoda de livrare" className="grid gap-2 sm:grid-cols-2">
                {(
                  [
                    ["COURIER_STANDARD", Truck],
                    ["LOCKER_EASYBOX", Box],
                  ] as const
                )
                  .filter(([value]) => value !== "LOCKER_EASYBOX" || (lockersEnabled && !courierOnly))
                  .map(([value, Icon]) => {
                    const method = SHIPPING_METHODS[value];
                    const fee = shippingFor(subtotal, value);
                    return (
                      <label
                        key={value}
                        className="flex cursor-pointer items-start gap-3 rounded-branch border border-line bg-bg px-4 py-3 transition-colors hover:border-line-strong has-checked:border-ink has-checked:bg-surface has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
                      >
                        <input
                          type="radio"
                          name="shippingMethod"
                          value={value}
                          checked={shippingMethod === value}
                          onChange={() => setShippingMethod(value)}
                          className="sr-only"
                        />
                        <Icon className="mt-0.5 size-5 shrink-0 text-metal" strokeWidth={1.5} aria-hidden="true" />
                        <span className="grid flex-1 gap-0.5">
                          <span className="flex items-baseline justify-between gap-3">
                            <span className="font-medium">{method.label}</span>
                            <span className="shrink-0 text-sm tabular-nums">{fee === 0 ? "Gratuit" : formatRon(fee)}</span>
                          </span>
                          <span className="text-xs text-muted">{method.detail}</span>
                        </span>
                      </label>
                    );
                  })}
              </div>
              {lockersEnabled && courierOnly && (
                <p className="text-sm text-muted">
                  „{courierOnly.name}” nu încape într-un easybox, așa că trimitem comanda prin curier, la adresă.
                </p>
              )}
              {locker ? (
                <LockerPicker error={errors.lockerId} initialCounty={account?.county} />
              ) : (
                <>
                  <label className="flex cursor-pointer items-center gap-3 text-sm">
                    <input
                      type="checkbox"
                      name="shippingSame"
                      checked={sameShipping}
                      onChange={(event) => setSameShipping(event.target.checked)}
                      className="size-5 accent-[var(--b-accent)]"
                    />
                    Livrez la adresa de facturare
                  </label>
                  {!sameShipping && (
                    <AddressFields prefix="shipping" errors={errors} nameLabel="Destinatar" addressLabel="Adresa de livrare" />
                  )}
                </>
              )}
              <p className="text-sm text-muted">
                Expediem cu AWB în toată România după gravare. Livrare gratuită de la {formatRon(FREE_SHIPPING_FROM_BANI)}.
              </p>
            </Section>

            <Section index={4} title="Mențiuni pentru atelier">
              <div className="grid gap-1.5">
                <label htmlFor="customerNote" className="text-sm">
                  Opțional
                </label>
                <textarea
                  id="customerNote"
                  name="customerNote"
                  rows={3}
                  maxLength={500}
                  aria-invalid={errors.customerNote ? true : undefined}
                  placeholder="De exemplu: termen dorit pentru un eveniment, detalii despre schița încărcată."
                  className="w-full rounded-branch border border-line-strong bg-bg px-4 py-3 text-ink placeholder:text-muted"
                />
                {errors.customerNote && <p className="text-sm text-metal-text">{errors.customerNote}</p>}
              </div>
            </Section>

            <Section index={5} title="Plata">
              <div className="flex gap-4 rounded-branch border border-line bg-surface p-5">
                <CreditCard className="mt-0.5 size-6 shrink-0 text-metal" strokeWidth={1.5} aria-hidden="true" />
                <div className="grid gap-1.5 text-sm">
                  <p className="font-medium">Exclusiv cu cardul, pe pagina securizată Stripe</p>
                  <p className="text-muted">
                    Nu oferim plata ramburs: o piesă gravată pe numele tău nu mai poate fi revândută dacă nu este ridicată.
                    Producția începe doar după confirmarea plății, iar datele cardului nu ajung niciodată la noi.
                  </p>
                </div>
              </div>

              <label className="flex cursor-pointer items-start gap-3 text-sm">
                <input
                  type="checkbox"
                  name="acceptTerms"
                  required
                  aria-invalid={errors.acceptTerms ? true : undefined}
                  className="mt-0.5 size-5 shrink-0 accent-[var(--b-accent)]"
                />
                <span>
                  Confirm că datele de personalizare introduse sunt corecte și înțeleg că produsele gravate/personalizate la
                  comandă sunt exceptate de la dreptul de retragere conform art. 16 lit. c din O.U.G. 34/2014.
                </span>
              </label>
              {errors.acceptTerms && <p className="-mt-3 text-sm text-metal-text">{errors.acceptTerms}</p>}
              <p className="-mt-2 text-xs text-muted">
                Plasând comanda accepți{" "}
                <Link href="/termeni-si-conditii" className="underline underline-offset-4" target="_blank">
                  Termenii și condițiile
                </Link>
                . Citește și{" "}
                <Link href="/politica-retur" className="underline underline-offset-4" target="_blank">
                  Politica de retur
                </Link>{" "}
                și{" "}
                <Link href="/politica-confidentialitate" className="underline underline-offset-4" target="_blank">
                  Politica de confidențialitate
                </Link>
                .
              </p>

              {state.formError && (
                <p id="checkout-error" role="alert" className="rounded-branch border border-metal/60 bg-bg px-4 py-3 text-sm">
                  {state.formError}
                </p>
              )}

              <div className="grid gap-3">
                <button
                  type="submit"
                  name="intent"
                  value="stripe"
                  disabled={pending || !stripeEnabled}
                  className="btn btn-primary w-full disabled:opacity-50"
                >
                  {pending && intent === "stripe" ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Lock className="size-4" aria-hidden="true" />
                  )}
                  Plătește cu cardul · {formatRon(total)}
                </button>
                {!stripeEnabled && (
                  <p className="text-center text-xs text-muted">
                    Plata Stripe nu este configurată pe acest server (STRIPE_SECRET_KEY lipsește).
                  </p>
                )}
                {simulationEnabled && (
                  <div className="grid gap-2 rounded-branch border border-dashed border-line-strong p-4">
                    <button
                      type="submit"
                      name="intent"
                      value="simulate"
                      disabled={pending}
                      className="btn btn-ghost w-full disabled:opacity-50"
                    >
                      {pending && intent === "simulate" ? (
                        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <FlaskConical className="size-4" aria-hidden="true" />
                      )}
                      Simulează plata (dezvoltare)
                    </button>
                    <p className="text-center text-xs text-muted">
                      Salvează comanda ca plătită, fără Stripe, ca să poți testa fluxul complet. Indisponibil cu chei Stripe live.
                    </p>
                  </div>
                )}
              </div>
            </Section>
          </form>

          <aside aria-labelledby="summary-title" className="lg:sticky lg:top-16 lg:self-start">
            <div className="grid gap-5 rounded-branch-lg border border-line bg-surface p-6 sm:p-7">
              <div className="flex items-baseline justify-between gap-4">
                <h2 id="summary-title" className="display text-2xl">
                  Sumarul comenzii
                </h2>
                <button
                  type="button"
                  onClick={openCart}
                  className="text-sm text-muted underline-offset-4 hover:text-ink hover:underline"
                >
                  Modifică coșul
                </button>
              </div>
              <ul className="grid divide-y divide-line border-y border-line lg:max-h-[52vh] lg:overflow-y-auto lg:pr-2">
                {items.map((item) => {
                  const quote = lineQuote(item);
                  const atelier = ATELIERS[item.branch];
                  return (
                    <li key={item.id} className="grid gap-3 py-5">
                      <div className="flex items-start justify-between gap-4">
                        <div className="grid gap-1.5">
                          <span
                            data-branch={item.branch}
                            className="eyebrow w-fit rounded-full border border-line bg-bg px-2 py-0.5 text-[10px] text-ink"
                          >
                            {atelier.shortName}
                          </span>
                          <p className="font-medium">{item.name}</p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="font-semibold tabular-nums">{formatRon(quote.totalBani)}</p>
                          <p className="text-xs text-muted tabular-nums">
                            {item.quantity} × {formatRon(quote.unitBani)}
                            {quote.discountPercent > 0 && ` · −${quote.discountPercent}%`}
                          </p>
                          {quote.setupFeeBani > 0 && (
                            <p className="text-xs text-muted tabular-nums">+ vectorizare {formatRon(quote.setupFeeBani)}</p>
                          )}
                        </div>
                      </div>
                      <EngravingDetails config={item.engraving} isWork={item.branch === "art"} />
                    </li>
                  );
                })}
                {addonLines.map(({ addon, quantity }) => (
                  <li key={addon.code} className="flex items-start justify-between gap-4 py-4 text-sm">
                    <span className="grid gap-0.5">
                      <span className="eyebrow text-[10px] text-muted">Accesoriu de atelier</span>
                      <span>
                        {quantity} × {addon.name}
                      </span>
                    </span>
                    <span className="shrink-0 font-semibold tabular-nums">{formatRon(addon.priceBani * quantity)}</span>
                  </li>
                ))}
              </ul>
              <dl className="grid gap-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted">Subtotal</dt>
                  <dd className="tabular-nums">{formatRon(subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">{locker ? "Livrare în easybox" : "Livrare prin curier"}</dt>
                  <dd className="tabular-nums">{shipping === 0 ? "Gratuită" : formatRon(shipping)}</dd>
                </div>
                <div className="flex items-baseline justify-between border-t border-line pt-3">
                  <dt>Total de plată</dt>
                  <dd className="display text-3xl tabular-nums">{formatRon(total)}</dd>
                </div>
              </dl>
              <p className="flex items-center gap-2 text-xs text-muted">
                <Lock className="size-3.5 shrink-0" aria-hidden="true" />
                Prețurile sunt recalculate și verificate de server înainte de plată.
              </p>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
