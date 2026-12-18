import { detailPhase, type DetailPhase } from "@/lib/eventPhase";
import { pickLocalized } from "@/lib/localized";
import type { Locale } from "@/i18n/routing";
import type { Event } from "@/types/event";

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

export function toPublicEvent(event: Event, locale: Locale, now?: number): PublicEvent {
  const phase = detailPhase(event, now);
  return {
    id: event.id,
    slug: event.slug,
    title: pickLocalized(event, "title", locale),
    description: pickLocalized(event, "description", locale),
    cover_image: event.cover_image,
    start_at: event.start_at,
    end_at: event.end_at,
    registration_close_at: event.registration_close_at,
    location: pickLocalized(event, "location", locale),
    map_url: event.map_url,
    capacity: event.capacity,
    registered_count: event.registered_count,
    seats_remaining: Math.max(event.capacity - event.registered_count, 0),
    phase,
    can_register: phase === "upcoming",
  };
}

export function eventDetailPayload(events: Event[], slug: string, locale: Locale, now?: number) {
  const current = events.find((item) => item.slug === slug);
  if (!current) return null;

  const ranked = events
    .filter((item) => item.id !== current.id)
    .map((item) => ({ item, open: detailPhase(item, now) === "upcoming" ? 0 : 1 }))
    .sort((a, b) => {
      if (a.open !== b.open) return a.open - b.open;
      return Date.parse(a.item.start_at) - Date.parse(b.item.start_at);
    })
    .slice(0, 3);

  return {
    event: toPublicEvent(current, locale, now),
    related: ranked.map(({ item }) => toPublicEvent(item, locale, now)),
  };
}
