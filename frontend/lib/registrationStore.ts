import { randomInt } from "node:crypto";
import { mockEvents } from "@/data/mockEvents";
import { detailPhase } from "@/lib/eventPhase";
import { pickLocalized } from "@/lib/localized";
import { normalizePhone, registrationSchema } from "@/lib/registrationSchema";
import type { Locale } from "@/i18n/routing";
import type { Event } from "@/types/event";

type StoredRegistration = {
  id: number;
  event_id: number;
  code: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  company: string;
  seats: number;
  locale: Locale;
  created_at: string;
};

type Bucket = {
  items: StoredRegistration[];
  seq: number;
};

const serverCopy = {
  required: "required",
  email: "email",
  phone: "phone",
  maxLength: () => "max",
};

function bucket(): Bucket {
  const root = globalThis as typeof globalThis & { __vcRegistrations?: Bucket };
  if (!root.__vcRegistrations) {
    root.__vcRegistrations = { items: [], seq: 1 };
  }
  return root.__vcRegistrations;
}

export function extraRegisteredCount(eventId: number) {
  return bucket()
    .items.filter((item) => item.event_id === eventId)
    .reduce((sum, item) => sum + item.seats, 0);
}

export function applyLiveCount(event: Event): Event {
  const base = mockEvents.find((item) => item.id === event.id) ?? event;
  return {
    ...base,
    registered_count: base.registered_count + extraRegisteredCount(base.id),
  };
}

function makeCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const items = bucket().items;
  for (let attempt = 0; attempt < 12; attempt += 1) {
    let body = "";
    for (let index = 0; index < 6; index += 1) {
      body += alphabet[randomInt(alphabet.length)];
    }
    const code = `VC-${body}`;
    if (!items.some((item) => item.code === code)) return code;
  }
  let extra = "";
  for (let index = 0; index < 8; index += 1) {
    extra += alphabet[randomInt(alphabet.length)];
  }
  return `VC-${extra}`;
}

function splitName(fullName: string) {
  const trimmed = fullName.trim().replace(/\s+/g, " ");
  const space = trimmed.indexOf(" ");
  if (space === -1) return { first_name: trimmed, last_name: "-" };
  return { first_name: trimmed.slice(0, space), last_name: trimmed.slice(space + 1) };
}

function seatsRemaining(event: Event) {
  const live = applyLiveCount(event);
  return Math.max(live.capacity - live.registered_count, 0);
}

export function emailAlreadyRegistered(slug: string, email: string) {
  const event = mockEvents.find((item) => item.slug === slug);
  const normalized = email.trim().toLowerCase();
  if (!event || !normalized) return false;
  return bucket().items.some((item) => item.event_id === event.id && item.email === normalized);
}

function parseSeats(raw: unknown) {
  if (raw === undefined) return 1;
  const seats = typeof raw === "number" ? raw : typeof raw === "string" ? Number(raw) : Number.NaN;
  if (!Number.isInteger(seats) || seats < 1) return null;
  return seats;
}

export type RegistrationMail = {
  to: string;
  locale: Locale;
  code: string;
  name: string;
  eventTitle: string;
  location: string;
  startAt: string;
  endAt: string;
};

export function createRegistration(slug: string, body: unknown, locale: Locale) {
  const event = mockEvents.find((item) => item.slug === slug);
  if (!event) {
    return { ok: false as const, status: 404, error: "invalid" as const };
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false as const, status: 422, error: "invalid" as const };
  }

  if ((body as { consent?: unknown }).consent !== true) {
    return { ok: false as const, status: 422, error: "consent_required" as const };
  }

  const parsed = registrationSchema(serverCopy).safeParse({
    ...(body as Record<string, unknown>),
    company: typeof (body as { company?: unknown }).company === "string" ? (body as { company: string }).company : "",
  });
  if (!parsed.success) {
    return { ok: false as const, status: 422, error: "invalid" as const };
  }

  const fullName = parsed.data.full_name.trim().replace(/\s+/g, " ");
  const names = splitName(fullName);
  if (names.first_name.length > 80 || names.last_name.length > 80) {
    return { ok: false as const, status: 422, error: "invalid" as const };
  }

  const live = applyLiveCount(event);
  const phase = detailPhase(live, Date.now());
  if (phase === "past") {
    return { ok: false as const, status: 422, error: "event_past" as const };
  }
  if (phase === "closed") {
    return { ok: false as const, status: 422, error: "registration_closed" as const };
  }
  const remaining = seatsRemaining(event);
  const requested = parseSeats((body as { seats?: unknown }).seats);
  if (requested === null) {
    return { ok: false as const, status: 422, error: "invalid" as const };
  }
  if (phase === "full" || requested > remaining) {
    return { ok: false as const, status: 422, error: "quota_full" as const };
  }
  const seats = requested;

  const email = parsed.data.email.toLowerCase();
  const duplicateEmail = bucket().items.some(
    (item) => item.event_id === event.id && item.email === email,
  );

  const store = bucket();
  const registration: StoredRegistration = {
    id: store.seq,
    event_id: event.id,
    code: makeCode(),
    first_name: names.first_name,
    last_name: names.last_name,
    email,
    phone: normalizePhone(parsed.data.phone),
    company: parsed.data.company ?? "",
    seats,
    locale,
    created_at: new Date().toISOString(),
  };
  store.seq += 1;
  store.items.push(registration);

  const mail: RegistrationMail = {
    to: email,
    locale,
    code: registration.code,
    name: fullName,
    eventTitle: pickLocalized(event, "title", locale),
    location: pickLocalized(event, "location", locale),
    startAt: event.start_at,
    endAt: event.end_at,
  };

  return {
    ok: true as const,
    status: 201,
    registration: {
      code: registration.code,
      full_name: fullName,
      seats,
      duplicate_email: duplicateEmail,
    },
    mail,
  };
}
