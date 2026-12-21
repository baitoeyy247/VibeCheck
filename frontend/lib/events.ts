import { detailPhase } from "@/lib/eventPhase";
import type { Event, EventStatus } from "@/types/event";

const badgeByStatus = {
  upcoming: "free",
  full: "full",
  closed: "registrationClosed",
  past: "past",
} as const satisfies Record<
  EventStatus,
  "free" | "full" | "registrationClosed" | "past"
>;

export type EventBadgeKey = (typeof badgeByStatus)[EventStatus];

export function eventBadgeKey(event: Event): EventBadgeKey {
  return badgeByStatus[event.status];
}

const listingRank: Record<EventStatus, number> = {
  upcoming: 0,
  full: 1,
  closed: 2,
  past: 3,
};

export function seatsRemaining(event: Event) {
  return Math.max(event.capacity - event.registered_count, 0);
}

export function nextUpcomingEvents(events: Event[], limit = 3, now?: number) {
  return events
    .filter((event) => !event.is_featured && detailPhase(event, now) !== "past")
    .sort((a, b) => new Date(a.start_at).getTime() - new Date(b.start_at).getTime())
    .slice(0, limit);
}

export function sortEventsForListing(events: Event[]) {
  return [...events].sort((a, b) => {
    const byStatus = listingRank[a.status] - listingRank[b.status];
    if (byStatus !== 0) return byStatus;
    return new Date(a.start_at).getTime() - new Date(b.start_at).getTime();
  });
}
