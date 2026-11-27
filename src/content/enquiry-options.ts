import { disciplines } from "@/content/disciplines";
import { industries } from "@/content/industries";
import type { EnquiryOption } from "@/lib/enquiry";

/**
 * The option lists the enquiry form offers, projected from the content so a
 * withdrawn division or sector disappears from the form with everything else.
 * The form receives these as props; the content modules stay on the server.
 */
export const divisionOptions: EnquiryOption[] = disciplines.map((d) => ({
  value: d.slug,
  label: d.name,
}));

export const sectorOptions: EnquiryOption[] = industries.map((i) => ({
  value: i.slug,
  label: i.name,
}));

export const labelFor = (options: EnquiryOption[], value: string) =>
  options.find((o) => o.value === value)?.label;
