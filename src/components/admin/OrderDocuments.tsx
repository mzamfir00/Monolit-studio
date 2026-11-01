"use client";

import { useState, useTransition } from "react";
import { Eye, FileText, Loader2, Mail, RotateCw, Send } from "lucide-react";
import { issueInvoiceAction, sendEmailAction, type ActionResult } from "@/app/admin/(portal)/actions";
import type { OrderEmail } from "@/lib/server/notifications";

export interface InvoiceState {
  label: string | null;
  href: string | null;
  isTest: boolean;
  error: string | null;
  paid: boolean;
}

export interface EmailState {
  kind: OrderEmail;
  label: string;
  /** Formatted send time, or null when it has not gone out. */
  sentAt: string | null;
  /** Whether the order has reached the stage this e-mail belongs to. */
  ready: boolean;
}

/** Invoice download / (re)issue and the four transactional e-mails with preview and manual send. */
export function OrderDocuments({
  orderId,
  invoice,
  emails,
  emailConfigured,
}: {
  orderId: string;
  invoice: InvoiceState;
  emails: EmailState[];
  emailConfigured: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [busy, setBusy] = useState<string | null>(null);
  const [result, setResult] = useState<ActionResult>({});
  const run = (key: string, task: () => Promise<ActionResult>) => {
    setBusy(key);
    startTransition(async () => {
      setResult(await task());
      setBusy(null);
    });
  };

  return (
    <div className="grid gap-5">
      <div className="grid gap-2">
        <h3 className="eyebrow text-[10px] text-muted">Factură</h3>
        {invoice.label && invoice.href ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm">
              {invoice.label}
              {invoice.isTest && (
                <span className="ml-2 rounded-full border border-dashed border-line-strong px-2 text-xs text-muted">test</span>
              )}
            </p>
            <a href={invoice.href} target="_blank" rel="noreferrer" className="btn btn-ghost min-h-9 px-3 text-xs">
              <FileText className="size-4" aria-hidden="true" />
              Descarcă factura PDF
            </a>
          </div>
        ) : invoice.paid ? (
          <div className="grid gap-2">
            <p className="text-sm text-muted">{invoice.error ? `Emiterea a eșuat: ${invoice.error}` : "Neemisă încă."}</p>
            <button
              type="button"
              disabled={pending}
              onClick={() => run("invoice", () => issueInvoiceAction(orderId))}
              className="btn btn-primary min-h-9 w-fit px-3 disabled:opacity-60"
            >
              {busy === "invoice" ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <RotateCw className="size-4" aria-hidden="true" />
              )}
              Emite factura
            </button>
          </div>
        ) : (
          <p className="text-sm text-muted">Se emite automat după plată.</p>
        )}
      </div>

      <div className="grid gap-2">
        <h3 className="eyebrow text-[10px] text-muted">E-mailuri către client</h3>
        {!emailConfigured && (
          <p className="text-xs text-muted">
            Resend nu este configurat: e-mailurile se scriu în jurnalul serverului. Le poți vedea cu „Previzualizare”.
          </p>
        )}
        <ul className="grid gap-1.5 text-sm">
          {emails.map((email) => (
            <li key={email.kind} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
              <span className="flex items-center gap-2">
                <Mail className={email.sentAt ? "size-4 text-metal" : "size-4 text-muted"} aria-hidden="true" />
                <span>
                  {email.label}
                  <span className="block text-xs text-muted">{email.sentAt ? `Trimis ${email.sentAt}` : "Netrimis"}</span>
                </span>
              </span>
              <span className="flex items-center gap-3 text-xs">
                <a
                  href={`/api/admin/email/${orderId}/${email.kind}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 text-muted hover:text-ink"
                >
                  <Eye className="size-3.5" aria-hidden="true" />
                  Previzualizare
                </a>
                {!email.sentAt && email.ready && (
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => run(email.kind, () => sendEmailAction(orderId, email.kind))}
                    className="flex items-center gap-1 font-medium hover:text-metal-text disabled:opacity-50"
                  >
                    {busy === email.kind ? (
                      <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <Send className="size-3.5" aria-hidden="true" />
                    )}
                    Trimite
                  </button>
                )}
              </span>
            </li>
          ))}
        </ul>
      </div>
      {(result.error || result.message) && (
        <p role="status" className={result.error ? "text-xs text-metal-text" : "text-xs text-muted"}>
          {result.error ?? result.message}
        </p>
      )}
    </div>
  );
}
