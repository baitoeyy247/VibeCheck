import { mockEvents } from "@/data/mockEvents";
import { mockSiteContents } from "@/data/mockSiteContents";
import { applyLiveCount } from "@/lib/registrationStore";
import type { Event } from "@/types/event";
import type { SiteContent } from "@/types/siteContent";

function byStartTime(a: Event, b: Event) {
  return new Date(a.start_at).getTime() - new Date(b.start_at).getTime();
}

export async function getEvents(): Promise<Event[]> {
  return mockEvents.map((event) => applyLiveCount(event)).sort(byStartTime);
}

export async function getFeaturedEvent(): Promise<Event | null> {
  return mockEvents.find((event) => event.is_featured) ?? null;
}

export async function getEventBySlug(slug: string): Promise<Event | null> {
  const event = mockEvents.find((item) => item.slug === slug);
  return event ? applyLiveCount(event) : null;
}

export async function getSiteContents(page?: string): Promise<SiteContent[]> {
  const items = page
    ? mockSiteContents.filter((item) => item.page === page)
    : mockSiteContents;

  return [...items].sort((a, b) => a.sort_order - b.sort_order);
}

export async function getSiteContent(
  page: string,
  key: string,
): Promise<SiteContent | null> {
  const items = await getSiteContents(page);
  return items.find((item) => item.key === key) ?? null;
}
