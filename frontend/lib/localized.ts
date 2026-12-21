import type { Locale } from "@/i18n/routing";
import type { SiteContent } from "@/types/siteContent";

export function pickLocalized(item: object, field: string, locale: Locale): string {
  const record = item as Record<string, unknown>;
  const localized = record[`${field}_${locale}`];
  if (typeof localized === "string" && localized.length > 0) {
    return localized;
  }

  const fallback = record[`${field}_th`];
  return typeof fallback === "string" ? fallback : "";
}

export function siteContentValue(
  items: SiteContent[],
  page: string,
  key: string,
  locale: Locale,
): string {
  const item = items.find((entry) => entry.page === page && entry.key === key);
  return item ? pickLocalized(item, "value", locale) : "";
}
