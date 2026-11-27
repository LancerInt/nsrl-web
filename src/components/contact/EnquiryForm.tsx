"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, Loader2, Mail, RotateCcw } from "lucide-react";

import { cn } from "@/lib/utils";
import { contact } from "@/content/site";
import {
  EMPTY_ENQUIRY,
  enquiryText,
  parseEnquiryContext,
  validateEnquiry,
  type EnquiryErrors,
  type EnquiryField,
  type EnquiryOption,
  type EnquiryValues,
} from "@/lib/enquiry";
import { buttonClasses } from "@/components/ui/ActionLink";

type Status =
  | { kind: "idle" }
  | { kind: "invalid"; count: number }
  | { kind: "submitting" }
  | { kind: "failed"; message: string }
  | { kind: "sent"; reference: string }
  | { kind: "drafted" };

/** Focus order for "jump to the first problem". */
const ORDER: EnquiryField[] = ["name", "email", "phone", "company", "division", "sector", "method", "message"];

/**
 * The enquiry form.
 *
 * Two delivery routes, and the form is explicit about which one it is using:
 *
 * - **Submission** (`deliveryEnabled`), when the server has a transport
 *   configured. The enquiry is validated here, POSTed to `/api/enquiry`,
 *   validated again there and delivered. Sending, failure and success are
 *   each a visible, announced state; a failure keeps everything typed and
 *   offers both a retry and the email draft.
 * - **Email draft**, always available and the only route until submission
 *   is configured. It opens a pre-filled message in the visitor's own mail
 *   application, and every label says that it still has to be sent from
 *   there — the page never claims to have delivered something it has not.
 *
 * Context arrives in the query string from whichever page linked here — a
 * division, a sector, a method — and lands in ordinary, editable fields, so
 * the visitor can see it, change it or clear it.
 */
export function EnquiryForm({
  divisions,
  sectors,
  deliveryEnabled,
}: {
  divisions: EnquiryOption[];
  sectors: EnquiryOption[];
  deliveryEnabled: boolean;
}) {
  const id = useId();
  const [values, setValues] = useState<EnquiryValues>(EMPTY_ENQUIRY);
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [carried, setCarried] = useState<string[]>([]);
  const fields = useRef<Partial<Record<EnquiryField, HTMLElement | null>>>({});
  const trap = useRef<HTMLInputElement>(null);
  const outcome = useRef<HTMLDivElement>(null);

  /* Context from the linking page. Read after mount (the page is static, so
     the query string is not known at render) and only once. */
  useEffect(() => {
    const context = parseEnquiryContext(window.location.search, { divisions, sectors });
    const notes: string[] = [];
    const label = (list: EnquiryOption[], v?: string) => list.find((o) => o.value === v)?.label;
    if (context.division) notes.push(label(divisions, context.division)!);
    if (context.sector) notes.push(label(sectors, context.sector)!);
    if (context.method) notes.push(context.method);
    if (!notes.length) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync from the URL
    setValues((v) => ({
      ...v,
      division: context.division ?? v.division,
      sector: context.sector ?? v.sector,
      method: context.method ?? v.method,
    }));
    setCarried(notes);
  }, [divisions, sectors]);

  useEffect(() => {
    if (status.kind === "sent" || status.kind === "failed") outcome.current?.focus();
  }, [status.kind]);

  const set = (field: EnquiryField) => (value: string) => {
    setValues((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => {
      if (!previous[field]) return previous;
      const next = { ...previous };
      delete next[field];
      return next;
    });
  };

  const check = (): boolean => {
    const nextErrors = validateEnquiry(values);
    setErrors(nextErrors);
    const invalid = ORDER.filter((f) => nextErrors[f]);
    if (invalid.length) {
      setStatus({ kind: "invalid", count: invalid.length });
      fields.current[invalid[0]]?.focus();
      return false;
    }
    return true;
  };

  const labels = {
    division: divisions.find((d) => d.value === values.division)?.label,
    sector: sectors.find((s) => s.value === values.sector)?.label,
  };

  const draftEmail = () => {
    if (!check()) return;
    const subject = [
      "Enquiry",
      labels.division,
      values.company.trim() || values.name.trim(),
    ]
      .filter(Boolean)
      .join(" — ");
    window.location.href = `mailto:${contact.email}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(enquiryText(values, labels))}`;
    setStatus({ kind: "drafted" });
  };

  const submit = async () => {
    if (!check()) return;
    setStatus({ kind: "submitting" });
    try {
      const response = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, website: trap.current?.value ?? "" }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        reference?: string;
        error?: string;
        fields?: EnquiryErrors;
      };

      if (response.ok && data.ok && data.reference) {
        setStatus({ kind: "sent", reference: data.reference });
        return;
      }
      if (response.status === 400 && data.fields) {
        setErrors(data.fields);
        const first = ORDER.find((f) => data.fields?.[f]);
        setStatus({ kind: "invalid", count: Object.keys(data.fields).length });
        if (first) fields.current[first]?.focus();
        return;
      }
      setStatus({
        kind: "failed",
        message:
          response.status === 429
            ? "Too many enquiries have been sent from this connection in the last few minutes."
            : "The enquiry could not be delivered just now.",
      });
    } catch {
      setStatus({
        kind: "failed",
        message: "The enquiry could not be sent — the connection to our server failed.",
      });
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status.kind === "submitting") return;
    if (deliveryEnabled) void submit();
    else draftEmail();
  };

  const reset = () => {
    setValues(EMPTY_ENQUIRY);
    setErrors({});
    setCarried([]);
    setStatus({ kind: "idle" });
  };

  const describedBy = (field: EnquiryField, hint?: boolean) =>
    [errors[field] ? `${id}-${field}-error` : null, hint ? `${id}-${field}-hint` : null]
      .filter(Boolean)
      .join(" ") || undefined;

  const common = (field: EnquiryField, hint = false) => ({
    id: `${id}-${field}`,
    name: field,
    value: values[field],
    "aria-invalid": errors[field] ? (true as const) : undefined,
    "aria-describedby": describedBy(field, hint),
    className: "field-control mt-2",
    disabled: status.kind === "submitting",
  });

  const busy = status.kind === "submitting";

  /* ── Delivered ───────────────────────────────────────────────────────── */
  if (status.kind === "sent") {
    return (
      <div className="rounded-[var(--radius-card)] border border-[var(--rule)] bg-canvas-raised p-[clamp(1.5rem,3.5vw,2.5rem)] shadow-[var(--shadow-md)]">
        <div ref={outcome} tabIndex={-1} role="status" className="outline-none">
          <CheckCircle2 aria-hidden className="h-6 w-6 text-signal-600" />
          <h3 className="mt-4 font-display text-h1 text-ink-950">Enquiry received.</h3>
          <p className="mt-3 max-w-[52ch] text-small text-neutral-600">
            Thank you, {values.name.trim().split(/\s+/)[0]}. Your enquiry has been delivered to
            the laboratory, and the reply will come to{" "}
            <span className="font-medium text-ink-900">{values.email.trim()}</span>.
          </p>
          <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-3 border-t border-[var(--rule)] pt-5">
            <div>
              <dt className="label-mono text-neutral-550">Reference</dt>
              <dd className="mt-1 font-mono text-small text-ink-950">{status.reference}</dd>
            </div>
            {labels.division ? (
              <div>
                <dt className="label-mono text-neutral-550">Division</dt>
                <dd className="mt-1 text-small text-ink-950">{labels.division}</dd>
              </div>
            ) : null}
          </dl>
        </div>
        <button type="button" onClick={reset} className={buttonClasses({ variant: "outline", className: "mt-7" })}>
          Write another enquiry
        </button>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      aria-busy={busy || undefined}
      className="rounded-[var(--radius-card)] border border-[var(--rule)] bg-canvas-raised p-[clamp(1.5rem,3.5vw,2.5rem)] shadow-[var(--shadow-md)]"
    >
      {/* Which route this form uses, stated before anything is typed. */}
      {!deliveryEnabled ? (
        <p className="mb-7 flex items-start gap-3 rounded-[var(--radius-control)] border border-[var(--rule)] bg-canvas-sunken px-4 py-3 text-small text-ink-800">
          <Mail aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-meniscus-600" />
          <span>
            <strong className="font-medium">Online submission is not connected yet.</strong>{" "}
            This form prepares an email in your own mail application, addressed to{" "}
            {contact.email}. Nothing is sent until you send it from there.
          </span>
        </p>
      ) : null}

      {carried.length ? (
        <div className="mb-7 rounded-[var(--radius-control)] border border-meniscus-500/30 bg-meniscus-100/50 px-4 py-3">
          <p className="text-small text-ink-900">
            <span className="font-medium">Carried over from the page you were reading:</span>{" "}
            {carried.join(" · ")}
          </p>
          <p className="mt-1 text-micro text-neutral-600">
            Filled in below — change or clear any of it.
          </p>
        </div>
      ) : null}

      {/* Honeypot. Hidden from people and assistive technology alike. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${id}-website`}>Leave this empty</label>
        <input ref={trap} id={`${id}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <fieldset disabled={busy} className="grid gap-x-6 gap-y-6 sm:grid-cols-2">
        <legend className="sr-only">Your details</legend>
        <Field id={id} field="name" label="Name" error={errors.name}>
          <input ref={(el) => { fields.current.name = el; }} {...common("name")} type="text" autoComplete="name" onChange={(e) => set("name")(e.target.value)} />
        </Field>

        <Field id={id} field="email" label="Email" error={errors.email}>
          <input ref={(el) => { fields.current.email = el; }} {...common("email")} type="email" inputMode="email" autoComplete="email" onChange={(e) => set("email")(e.target.value)} />
        </Field>

        <Field id={id} field="phone" label="Telephone" optional error={errors.phone}>
          <input ref={(el) => { fields.current.phone = el; }} {...common("phone")} type="tel" inputMode="tel" autoComplete="tel" onChange={(e) => set("phone")(e.target.value)} />
        </Field>

        <Field id={id} field="company" label="Company" optional error={errors.company}>
          <input ref={(el) => { fields.current.company = el; }} {...common("company")} type="text" autoComplete="organization" onChange={(e) => set("company")(e.target.value)} />
        </Field>

        <Field id={id} field="division" label="Division" optional error={errors.division}>
          <select ref={(el) => { fields.current.division = el; }} {...common("division")} onChange={(e) => set("division")(e.target.value)}>
            <option value="">Not sure yet</option>
            {divisions.map((d) => (
              <option key={d.value} value={d.value}>{d.label}</option>
            ))}
          </select>
        </Field>

        <Field id={id} field="sector" label="Sector" optional error={errors.sector}>
          <select ref={(el) => { fields.current.sector = el; }} {...common("sector")} onChange={(e) => set("sector")(e.target.value)}>
            <option value="">Not sure yet</option>
            {sectors.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </Field>

        <Field id={id} field="method" label="Method or guideline" optional className="sm:col-span-2" error={errors.method}>
          <input ref={(el) => { fields.current.method = el; }} {...common("method")} type="text" placeholder="e.g. OECD 203, skin sensitisation" onChange={(e) => set("method")(e.target.value)} />
        </Field>

        <Field
          id={id}
          field="message"
          label="What do you need to prove?"
          className="sm:col-span-2"
          error={errors.message}
          hint="The test item, and the authority the dossier is going to, if you know them."
        >
          <textarea ref={(el) => { fields.current.message = el; }} {...common("message", true)} rows={6} className="field-control mt-2 resize-y" onChange={(e) => set("message")(e.target.value)} />
        </Field>
      </fieldset>

      <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4 border-t border-[var(--rule)] pt-7">
        <button type="submit" disabled={busy} className={buttonClasses()}>
          {busy ? <Loader2 aria-hidden className="h-4 w-4 animate-spin motion-reduce:animate-none" /> : null}
          {deliveryEnabled ? (busy ? "Sending…" : "Send enquiry") : "Compose enquiry email"}
        </button>

        {deliveryEnabled ? (
          <button type="button" onClick={draftEmail} disabled={busy} className={buttonClasses({ variant: "text" })}>
            Or draft it in your email app
          </button>
        ) : (
          <p className="text-micro text-neutral-600">
            Opens a pre-filled draft in your mail application — you still need to send it.
          </p>
        )}
      </div>

      <div ref={outcome} tabIndex={-1} role="status" aria-live="polite" className="outline-none empty:hidden">
        {status.kind === "invalid" ? (
          <Notice tone="error">
            {status.count} {status.count === 1 ? "field needs" : "fields need"} attention before
            this enquiry can be sent.
          </Notice>
        ) : null}
        {status.kind === "failed" ? (
          <Notice tone="error">
            <span className="block font-medium">{status.message}</span>
            <span className="mt-1 block">
              Everything you typed is still here. Try again, draft it as an email instead, or call{" "}
              <a href={`tel:${contact.phoneHref}`} className="underline underline-offset-4">{contact.phoneDisplay}</a>.
            </span>
            <span className="mt-4 flex flex-wrap gap-3">
              <button type="button" onClick={() => void submit()} className={buttonClasses({ size: "compact" })}>
                <RotateCcw aria-hidden className="h-4 w-4" /> Try again
              </button>
              <button type="button" onClick={draftEmail} className={buttonClasses({ variant: "outline", size: "compact" })}>
                Draft as email
              </button>
            </span>
          </Notice>
        ) : null}
        {status.kind === "drafted" ? (
          <Notice tone="info">
            A draft addressed to {contact.email} should have opened in your mail application.{" "}
            <strong className="font-medium">It has not been sent yet</strong> — send it from there
            and it reaches us directly. If nothing opened, write to {contact.email} or call{" "}
            {contact.phoneDisplay}.
          </Notice>
        ) : null}
      </div>
    </form>
  );
}

function Field({
  id,
  field,
  label,
  optional,
  hint,
  error,
  className,
  children,
}: {
  id: string;
  field: EnquiryField;
  label: string;
  optional?: boolean;
  hint?: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={`${id}-${field}`} className="label-form text-ink-900">
        {label}
        {optional ? <span className="ml-1.5 font-normal text-neutral-550">(optional)</span> : null}
      </label>
      {children}
      {hint ? (
        <p id={`${id}-${field}-hint`} className="mt-2 text-micro text-neutral-600">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-${field}-error`} className="mt-2 flex items-start gap-2 text-micro text-alert-700">
          <AlertTriangle aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}

function Notice({ tone, children }: { tone: "error" | "info"; children: React.ReactNode }) {
  const error = tone === "error";
  return (
    <div
      className={cn(
        "mt-6 flex items-start gap-3 rounded-[var(--radius-control)] border-l-2 py-4 pl-4 pr-5 text-small",
        error ? "border-alert-500 bg-alert-50 text-alert-900" : "border-signal-500 bg-signal-50 text-ink-900",
      )}
    >
      {error ? (
        <AlertTriangle aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-alert-700" />
      ) : (
        <Mail aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-signal-600" />
      )}
      <div>{children}</div>
    </div>
  );
}
