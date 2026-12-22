import { fetchEventBySlug, fetchEvents } from "@/lib/backendApi";
import { getSiteContentRows } from "@/lib/siteContent";
import type { Event } from "@/types/event";
import type { SiteContent } from "@/types/siteContent";

function byStartTime(a: Event, b: Event) {
  return new Date(a.start_at).getTime() - new Date(b.start_at).getTime();
}

export async function getEvents(): Promise<Event[]> {
  const events = await fetchEvents();
  return [...events].sort(byStartTime);
}

export async function getFeaturedEvent(): Promise<Event | null> {
  const events = await getEvents();
  return events.find((event) => event.is_featured) ?? null;
}

export async function getEventBySlug(slug: string): Promise<Event | null> {
  return fetchEventBySlug(slug);
}

export async function getSiteContents(locale: string, page?: string): Promise<SiteContent[]> {
  return getSiteContentRows(locale, page);
}

export async function getSiteContent(
  locale: string,
  page: string,
  key: string,
): Promise<SiteContent | null> {
  const items = await getSiteContents(locale, page);
  return items.find((item) => item.key === key) ?? null;
}
