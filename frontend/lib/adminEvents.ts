export type AdminEvent = {
  id: number;
  slug: string;
  title_th: string;
  title_en: string | null;
  excerpt_th: string;
  excerpt_en: string | null;
  description_th: string;
  description_en: string | null;
  cover_image: string | null;
  start_at: string;
  end_at: string;
  location_th: string;
  location_en: string | null;
  map_url: string | null;
  capacity: number;
  registered_count: number;
  seats_remaining: number;
  registration_close_at: string;
  status: "draft" | "published";
  phase: string;
  is_featured: boolean;
  categories?: AdminCategory[];
  category_ids?: number[];
};

export type AdminCategory = {
  id: number;
  name: string;
  slug: string;
};

export type AdminEventList = {
  data: AdminEvent[];
  meta: { current_page: number; last_page: number; per_page: number; total: number };
};

export type EventFormState = {
  slug: string;
  title_th: string;
  title_en: string;
  excerpt_th: string;
  excerpt_en: string;
  description_th: string;
  description_en: string;
  cover_image: string;
  start_at: string;
  end_at: string;
  location_th: string;
  location_en: string;
  map_url: string;
  capacity: string;
  registration_close_at: string;
  status: "draft" | "published";
  is_featured: boolean;
  category_ids: number[];
};

export const emptyEventForm = (): EventFormState => ({
  slug: "",
  title_th: "",
  title_en: "",
  excerpt_th: "",
  excerpt_en: "",
  description_th: "",
  description_en: "",
  cover_image: "",
  start_at: "",
  end_at: "",
  location_th: "",
  location_en: "",
  map_url: "",
  capacity: "50",
  registration_close_at: "",
  status: "draft",
  is_featured: false,
  category_ids: [],
});

export function eventToForm(event: AdminEvent): EventFormState {
  return {
    slug: event.slug,
    title_th: event.title_th,
    title_en: event.title_en ?? "",
    excerpt_th: event.excerpt_th,
    excerpt_en: event.excerpt_en ?? "",
    description_th: event.description_th,
    description_en: event.description_en ?? "",
    cover_image: event.cover_image ?? "",
    start_at: toDateTimeLocal(event.start_at),
    end_at: toDateTimeLocal(event.end_at),
    location_th: event.location_th,
    location_en: event.location_en ?? "",
    map_url: event.map_url ?? "",
    capacity: String(event.capacity),
    registration_close_at: toDateTimeLocal(event.registration_close_at),
    status: event.status,
    is_featured: event.is_featured,
    category_ids: event.category_ids ?? event.categories?.map((category) => category.id) ?? [],
  };
}

export function toDateTimeLocal(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Bangkok",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const read = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return `${read("year")}-${read("month")}-${read("day")}T${read("hour")}:${read("minute")}`;
}

export function fromDateTimeLocal(value: string) {
  return value ? `${value}:00+07:00` : "";
}

export function eventWritePayload(event: AdminEvent, patch: Partial<EventFormState> = {}) {
  const form = { ...eventToForm(event), ...patch };
  return {
    slug: form.slug.trim(),
    title_th: form.title_th.trim(),
    title_en: form.title_en.trim() || null,
    excerpt_th: form.excerpt_th.trim(),
    excerpt_en: form.excerpt_en.trim() || null,
    description_th: form.description_th.trim(),
    description_en: form.description_en.trim() || null,
    cover_image: form.cover_image.trim() || null,
    start_at: fromDateTimeLocal(form.start_at),
    end_at: fromDateTimeLocal(form.end_at),
    location_th: form.location_th.trim(),
    location_en: form.location_en.trim() || null,
    map_url: form.map_url.trim() || null,
    capacity: Number(form.capacity),
    registration_close_at: fromDateTimeLocal(form.registration_close_at),
    status: form.status,
    is_featured: form.is_featured,
    category_ids: form.category_ids,
  };
}

export function statusLabel(status: string, phase?: string) {
  if (status === "draft") return "ฉบับร่าง";
  if (phase === "past") return "ผ่านไปแล้ว";
  if (phase === "full") return "เต็มแล้ว";
  if (phase === "closed") return "ปิดรับสมัคร";
  return "เผยแพร่";
}
