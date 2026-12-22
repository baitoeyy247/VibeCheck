import { cache } from "react";
import { connection } from "next/server";
import { fetchBackend, resolveContentMedia } from "@/lib/backendApi";
import { fallbackSiteContents } from "@/lib/siteContentFallback";
import {
  contentPages,
  type ContentLocale,
  type ContentPage,
  type PublicContentsResponse,
  type SiteContent,
  type SiteContentType,
} from "@/types/siteContent";

export { contentPages };
export type { ContentLocale, ContentPage, PublicContentsResponse };

const imageKeys = new Set(["logo", "about_image", "cta_image", "banner_image"]);

export function contentLocale(locale: string): ContentLocale {
  return locale === "en" ? "en" : "th";
}

export function isContentPage(page: string): page is ContentPage {
  return (contentPages as readonly string[]).includes(page);
}

export function localizedContentValue(
  valueTh: string,
  valueEn: string | null | undefined,
  locale: string,
): string {
  if (contentLocale(locale) === "en" && typeof valueEn === "string" && valueEn.trim() !== "") {
    return valueEn;
  }
  return valueTh;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function parsePublicContents(body: unknown, page: ContentPage, locale: ContentLocale): PublicContentsResponse {
  const payload = asRecord(body);
  const contents = asRecord(payload?.contents);
  if (!payload || payload.page !== page || !contents) {
    throw new Error("Backend contents request failed (invalid payload)");
  }

  const localized = Object.fromEntries(
    Object.entries(contents).map(([key, value]) => [key, typeof value === "string" ? value : ""]),
  );

  return {
    page,
    locale: payload.locale === "en" ? "en" : locale,
    contents: localized,
  };
}

const contentsRequestState = cache(() => ({ unavailable: false }));

async function fetchPublicContents(page: ContentPage, locale: ContentLocale): Promise<PublicContentsResponse> {
  const state = contentsRequestState();
  if (state.unavailable) {
    throw new Error("Backend contents request skipped");
  }

  const query = new URLSearchParams({ page, locale });
  try {
    const response = await fetchBackend(`/contents?${query}`, { attempts: 1, timeoutMs: 1500 });
    const body = await response.json().catch(() => null);
    if (response.status !== 200) {
      throw new Error(`Backend contents request failed (${response.status})`);
    }
    return parsePublicContents(body, page, locale);
  } catch (error) {
    state.unavailable = true;
    throw error;
  }
}

function resolveContents(contents: Record<string, string>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(contents).map(([key, value]) => [
      key,
      imageKeys.has(key) ? resolveContentMedia(value) : value,
    ]),
  );
}

function inferType(key: string): SiteContentType {
  if (imageKeys.has(key)) return "image";
  if (key.endsWith("_url") || key === "facebook" || key === "instagram" || key === "line") return "url";
  return "text";
}

export function toSiteContentRows(page: ContentPage, contents: Record<string, string>): SiteContent[] {
  return Object.entries(contents).map(([key, value], index) => ({
    id: index + 1,
    page,
    key,
    type: inferType(key),
    label: key,
    value_th: value,
    value_en: value,
    sort_order: index + 1,
  }));
}

export const getPublicContents = cache(async function getPublicContents(
  page: ContentPage,
  locale: string,
): Promise<PublicContentsResponse> {
  await connection();
  const resolvedLocale = contentLocale(locale);
  const payload = await fetchPublicContents(page, resolvedLocale);
  return { ...payload, contents: resolveContents(payload.contents) };
});

export async function getSiteContentRows(locale: string, page?: string): Promise<SiteContent[]> {
  try {
    if (page) {
      if (!isContentPage(page)) return [];
      const payload = await getPublicContents(page, locale);
      return toSiteContentRows(payload.page, payload.contents);
    }

    const pages = await Promise.all(contentPages.map((contentPage) => getPublicContents(contentPage, locale)));
    return pages.flatMap((payload) => toSiteContentRows(payload.page, payload.contents));
  } catch {
    return fallbackSiteContents(locale, page && isContentPage(page) ? page : undefined);
  }
}

export async function getSiteContentValue(
  locale: string,
  page: string,
  key: string,
): Promise<string> {
  if (!isContentPage(page)) return "";
  try {
    const payload = await getPublicContents(page, locale);
    return payload.contents[key] ?? "";
  } catch {
    const row = fallbackSiteContents(locale, page).find((item) => item.key === key);
    return row?.value_th ?? "";
  }
}
