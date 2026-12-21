import type { Event } from "@/types/event";

export type DetailPhase = "upcoming" | "full" | "closed" | "past";

export function detailPhase(event: Event, now?: number): DetailPhase {
  const seats = Math.max(event.capacity - event.registered_count, 0);
  if (now !== undefined) {
    const endAt = Date.parse(event.end_at);
    if (Number.isFinite(endAt) && now >= endAt) return "past";
    if (event.status === "full" || seats <= 0) return "full";
    const closesAt = Date.parse(event.registration_close_at);
    if (Number.isFinite(closesAt) && now > closesAt && now < endAt) return "closed";
    return "upcoming";
  }

  if (event.status === "past") return "past";
  if (event.status === "full" || seats <= 0) return "full";
  if (event.status === "closed") return "closed";
  return "upcoming";
}

export function canRegisterForEvent(event: Event, now?: number) {
  return detailPhase(event, now) === "upcoming";
}
