export const contentPages = ["header", "home", "events", "event_detail", "contact", "footer"] as const;

export type ContentPage = (typeof contentPages)[number];

export const contentLocales = ["th", "en"] as const;

export type ContentLocale = (typeof contentLocales)[number];

export const siteContentTypes = ["text", "textarea", "image", "url"] as const;

export type SiteContentType = (typeof siteContentTypes)[number];

/** Row shape stored in Laravel `site_contents` and returned by the admin contents API. */
export type SiteContent = {
  id: number;
  page: string;
  key: string;
  type: SiteContentType;
  label: string;
  value_th: string;
  value_en: string | null;
  sort_order: number;
};

/** Public Laravel GET /api/contents payload. Values are already localized, with Thai fallback. */
export type PublicContentsResponse = {
  page: ContentPage;
  locale: ContentLocale;
  contents: Record<string, string>;
};
