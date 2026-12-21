export const siteContentTypes = ["text", "textarea", "image", "url"] as const;

export type SiteContentType = (typeof siteContentTypes)[number];

export type SiteContent = {
  id: number;
  page: string;
  key: string;
  type: SiteContentType;
  label: string;
  value_th: string;
  value_en: string;
  sort_order: number;
};
