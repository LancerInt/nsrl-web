/**
 * The enquiry contract, shared by the form in the browser and the route
 * handler on the server, so the two can never disagree about what a valid
 * enquiry is or what context a link may carry.
 *
 * Deliberately free of content imports: the client bundle receives the
 * division and sector option lists as props from the server, not the whole
 * content modules.
 */

/** What a page knows about the visitor's question when it links to Contact. */
export type EnquiryContext = {
  /** A division slug, e.g. `toxicology`. */
  division?: string;
  /** A sector slug, e.g. `agrochemical`. */
  sector?: string;
  /** A method, guideline or capability group, verbatim from the content. */
  method?: string;
};

export type EnquiryOption = { value: string; label: string };

const METHOD_MAX = 160;

/**
 * Link to the enquiry form carrying the page's context. Every "discuss this"
 * action on the site goes through here, so the parameter names live in one
 * place.
 */
export function enquiryHref(context: EnquiryContext = {}): string {
  const params = new URLSearchParams();
  if (context.division) params.set("division", context.division);
  if (context.sector) params.set("sector", context.sector);
  if (context.method) params.set("method", context.method.slice(0, METHOD_MAX));
  const query = params.toString();
  return `/contact${query ? `?${query}` : ""}#enquiry`;
}

/**
 * Read context from a query string, keeping only what can be trusted: slugs
 * must name a real division or sector, and the method is plain text, trimmed
 * and capped. Anything else is dropped rather than echoed into the form.
 */
export function parseEnquiryContext(
  search: string,
  known: { divisions: EnquiryOption[]; sectors: EnquiryOption[] },
): EnquiryContext {
  const params = new URLSearchParams(search);
  const division = params.get("division") ?? "";
  const sector = params.get("sector") ?? "";
  const method = (params.get("method") ?? "").replace(/\s+/g, " ").trim().slice(0, METHOD_MAX);

  return {
    division: known.divisions.some((d) => d.value === division) ? division : undefined,
    sector: known.sectors.some((s) => s.value === sector) ? sector : undefined,
    method: method || undefined,
  };
}

/* -------------------------------------------------------------------------- */
/*  Validation                                                                */
/* -------------------------------------------------------------------------- */

export type EnquiryValues = {
  name: string;
  email: string;
  phone: string;
  company: string;
  division: string;
  sector: string;
  method: string;
  message: string;
};

export type EnquiryField = keyof EnquiryValues;
export type EnquiryErrors = Partial<Record<EnquiryField, string>>;

export const EMPTY_ENQUIRY: EnquiryValues = {
  name: "",
  email: "",
  phone: "",
  company: "",
  division: "",
  sector: "",
  method: "",
  message: "",
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Upper bounds, enforced on both sides so the server never trusts the form. */
export const ENQUIRY_LIMITS: Record<EnquiryField, number> = {
  name: 120,
  email: 200,
  phone: 40,
  company: 160,
  division: 60,
  sector: 60,
  method: METHOD_MAX,
  message: 5000,
};

export function validateEnquiry(values: EnquiryValues): EnquiryErrors {
  const errors: EnquiryErrors = {};

  if (!values.name.trim()) errors.name = "Enter your name so we know who is asking.";

  if (!values.email.trim()) {
    errors.email = "Enter an email address for the written reply.";
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = "That address is missing something — check the @ and the domain.";
  }

  /* Telephone is optional; if given it must be dialable. */
  if (values.phone.trim() && values.phone.replace(/\D/g, "").length < 7) {
    errors.phone = "That number looks too short — include the country or area code.";
  }

  if (values.message.trim().length < 20) {
    errors.message = "Describe the study or programme briefly — a sentence or two is enough.";
  }

  for (const field of Object.keys(ENQUIRY_LIMITS) as EnquiryField[]) {
    if (!errors[field] && values[field].length > ENQUIRY_LIMITS[field]) {
      errors[field] = `Keep this under ${ENQUIRY_LIMITS[field].toLocaleString("en-GB")} characters.`;
    }
  }

  return errors;
}

/** Coerce an untrusted JSON body into the value shape, dropping extras. */
export function coerceEnquiry(input: unknown): EnquiryValues {
  const source = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const out = { ...EMPTY_ENQUIRY };
  for (const field of Object.keys(EMPTY_ENQUIRY) as EnquiryField[]) {
    const value = source[field];
    out[field] = typeof value === "string" ? value : "";
  }
  return out;
}

/** The plain-text rendering used by both the email draft and delivery. */
export function enquiryText(
  values: EnquiryValues,
  labels: { division?: string; sector?: string } = {},
): string {
  return [
    `Name: ${values.name.trim()}`,
    `Company: ${values.company.trim() || "—"}`,
    `Email: ${values.email.trim()}`,
    `Telephone: ${values.phone.trim() || "—"}`,
    `Division: ${labels.division ?? (values.division || "—")}`,
    `Sector: ${labels.sector ?? (values.sector || "—")}`,
    `Method or guideline: ${values.method.trim() || "—"}`,
    "",
    values.message.trim(),
  ].join("\r\n");
}
