import { cache } from "react";
import type { Event, EventCategory, EventCategoryItem, EventStatus } from "@/types/event";

const phases = ["upcoming", "full", "closed", "past"] as const;

const categoryBySlug: Record<string, EventCategory> = {
  "lights-on-the-chao-phraya": "concert",
  "siam-evening-jazz": "live",
  "lumphini-indie-session": "live",
  "chula-campus-live": "concert",
  "chiang-mai-acoustic-night": "live",
  "banglamphu-story-songs": "live",
  "thai-pop-tribute": "concert",
  "october-river-fest": "concert",
};

type ApiEvent = {
  id?: unknown;
  slug?: unknown;
  title_th?: unknown;
  title_en?: unknown;
  excerpt_th?: unknown;
  excerpt_en?: unknown;
  description_th?: unknown;
  description_en?: unknown;
  cover_image?: unknown;
  start_at?: unknown;
  end_at?: unknown;
  location_th?: unknown;
  location_en?: unknown;
  map_url?: unknown;
  capacity?: unknown;
  registered_count?: unknown;
  registration_close_at?: unknown;
  phase?: unknown;
  is_featured?: unknown;
  categories?: unknown;
};

export type ApiCategory = EventCategoryItem;

export function backendApiBase() {
  const value = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/$/, "");
  if (!value) {
    throw new Error("NEXT_PUBLIC_API_URL is not set");
  }
  return value;
}

function backendOrigin() {
  return backendApiBase().replace(/\/api$/, "");
}

function text(value: unknown) {
  return typeof value === "string" ? value : "";
}

function count(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function phaseOf(value: unknown): EventStatus {
  return phases.includes(value as EventStatus) ? (value as EventStatus) : "upcoming";
}

export function resolveMediaUrl(path: string) {
  if (!path || /^https?:\/\//i.test(path)) return path;
  const origin = backendOrigin();
  return `${origin}${path.startsWith("/") ? path : `/${path}`}`;
}

export function resolveContentMedia(path: string) {
  if (!path || path.startsWith("/images/") || /^https?:\/\//i.test(path)) return path;
  return resolveMediaUrl(path);
}

function categoriesOf(raw: unknown, slug: string): EventCategoryItem[] {
  if (Array.isArray(raw)) {
    const items = raw.flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const row = item as { id?: unknown; name?: unknown; slug?: unknown };
      const categorySlug = text(row.slug);
      if (!categorySlug) return [];
      return [
        {
          id: typeof row.id === "number" ? row.id : 0,
          name: text(row.name) || categorySlug,
          slug: categorySlug,
        },
      ];
    });
    if (items.length > 0) return items;
  }

  const fallback = categoryBySlug[slug] ?? "concert";
  return [{ id: 0, name: fallback, slug: fallback }];
}

export function toEvent(raw: ApiEvent): Event | null {
  const slug = text(raw.slug);
  if (!slug || typeof raw.id !== "number") return null;
  const categories = categoriesOf(raw.categories, slug);

  return {
    id: raw.id,
    slug,
    category: categories[0]?.slug ?? categoryBySlug[slug] ?? "concert",
    categories,
    title_th: text(raw.title_th),
    title_en: text(raw.title_en),
    excerpt_th: text(raw.excerpt_th),
    excerpt_en: text(raw.excerpt_en),
    description_th: text(raw.description_th),
    description_en: text(raw.description_en),
    cover_image: resolveMediaUrl(text(raw.cover_image)),
    start_at: text(raw.start_at),
    end_at: text(raw.end_at),
    location_th: text(raw.location_th),
    location_en: text(raw.location_en),
    map_url: text(raw.map_url),
    capacity: count(raw.capacity),
    registered_count: count(raw.registered_count),
    registration_close_at: text(raw.registration_close_at),
    status: phaseOf(raw.phase),
    is_featured: raw.is_featured === true,
  };
}

export type FetchBackendOptions = {
  attempts?: number;
  timeoutMs?: number;
};

export async function fetchBackend(path: string, options: FetchBackendOptions = {}): Promise<Response> {
  const url = `${backendApiBase()}${path}`;
  const attempts = options.attempts ?? 1;
  const timeoutMs = options.timeoutMs ?? 1500;
  let lastError: unknown;

  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      return await fetch(url, {
        cache: "no-store",
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (error) {
      lastError = error;
      if (attempt < attempts - 1) {
        await new Promise((resolve) => setTimeout(resolve, 120 * (attempt + 1)));
      }
    }
  }

  throw lastError;
}

const eventFetchOptions: FetchBackendOptions = { attempts: 3, timeoutMs: 4000 };

async function readBackend(
  path: string,
  options: FetchBackendOptions = {},
): Promise<{ status: number; body: unknown }> {
  const response = await fetchBackend(path, options);
  const body = await response.json().catch(() => null);
  return { status: response.status, body };
}

export const fetchEvents = cache(async function fetchEvents(type?: "upcoming" | "past"): Promise<Event[]> {
  const path = type ? `/events?type=${type}` : "/events";
  const { status, body } = await readBackend(path, eventFetchOptions);
  if (status !== 200 || !body || typeof body !== "object" || !Array.isArray((body as { events?: unknown }).events)) {
    throw new Error(`Backend events request failed (${status})`);
  }

  return (body as { events: ApiEvent[] }).events
    .map((event) => toEvent(event))
    .filter((event): event is Event => event !== null);
});

export const fetchCategories = cache(async function fetchCategories(): Promise<ApiCategory[]> {
  const { status, body } = await readBackend("/categories", eventFetchOptions);
  if (status !== 200 || !body || typeof body !== "object" || !Array.isArray((body as { categories?: unknown }).categories)) {
    throw new Error(`Backend categories request failed (${status})`);
  }

  return (body as { categories: unknown[] }).categories.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const row = item as { id?: unknown; name?: unknown; slug?: unknown };
    const slug = text(row.slug);
    if (!slug || typeof row.id !== "number") return [];
    return [{ id: row.id, name: text(row.name) || slug, slug }];
  });
});

export const fetchEventBySlug = cache(async function fetchEventBySlug(slug: string): Promise<Event | null> {
  const { status, body } = await readBackend(`/events/${encodeURIComponent(slug)}`, eventFetchOptions);
  if (status === 404) return null;
  if (status !== 200 || !body || typeof body !== "object") {
    throw new Error(`Backend event request failed (${status})`);
  }

  return toEvent((body as { event?: ApiEvent }).event ?? {});
});
