import { mockEvents } from "@/data/mockEvents";
import { detailPhase, type DetailPhase } from "@/lib/eventPhase";
import { applyLiveCount } from "@/lib/registrationStore";
import { pickLocalized } from "@/lib/localized";
import type { Locale } from "@/i18n/routing";

export type PublicEvent = {
  id: number;
  slug: string;
  title: string;
  description: string;
  cover_image: string;
  start_at: string;
  end_at: string;
  registration_close_at: string;
  location: string;
  map_url: string;
  capacity: number;
  registered_count: number;
  seats_remaining: number;
  phase: DetailPhase;
  can_register: boolean;
};

export function toPublicEvent(eventId: number, locale: Locale, now?: number): PublicEvent | null {
  const event = mockEvents.find((item) => item.id === eventId);
  if (!event) return null;
  const live = applyLiveCount(event);
  const phase = detailPhase(live, now);
  return {
    id: live.id,
    slug: live.slug,
    title: pickLocalized(live, "title", locale),
    description: pickLocalized(live, "description", locale),
    cover_image: live.cover_image,
    start_at: live.start_at,
    end_at: live.end_at,
    registration_close_at: live.registration_close_at,
    location: pickLocalized(live, "location", locale),
    map_url: live.map_url,
    capacity: live.capacity,
    registered_count: live.registered_count,
    seats_remaining: Math.max(live.capacity - live.registered_count, 0),
    phase,
    can_register: phase === "upcoming",
  };
}

export function eventDetailPayload(slug: string, locale: Locale, now?: number) {
  const current = mockEvents.find((item) => item.slug === slug);
  if (!current) return null;

  const others = mockEvents.filter((item) => item.id !== current.id);
  const ranked = others
    .map((item) => ({ item, live: applyLiveCount(item) }))
    .sort((a, b) => {
      const aOpen = detailPhase(a.live, now) === "upcoming" ? 0 : 1;
      const bOpen = detailPhase(b.live, now) === "upcoming" ? 0 : 1;
      if (aOpen !== bOpen) return aOpen - bOpen;
      return Date.parse(a.item.start_at) - Date.parse(b.item.start_at);
    })
    .slice(0, 3);

  return {
    event: toPublicEvent(current.id, locale, now),
    related: ranked
      .map(({ item }) => toPublicEvent(item.id, locale, now))
      .filter((item): item is PublicEvent => item !== null),
  };
}
