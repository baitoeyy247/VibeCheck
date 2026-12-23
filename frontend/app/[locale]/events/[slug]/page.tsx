import { Calendar, Clock, MapPin, Users } from "lucide-react";
import { Suspense } from "react";
import { hasLocale } from "next-intl";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { EventCard } from "@/components/events/EventCard";
import { EventCover } from "@/components/events/EventCover";
import { EventMap } from "@/components/events/EventMap";
import { RichText } from "@/components/events/RichText";
import { StickyRegister } from "@/components/events/StickyRegister";
import { EventRegistrationForm } from "@/components/registration/EventRegistrationForm";
import { Shell } from "@/components/Shell";
import { Link } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { connection } from "next/server";
import { formatEventWhen, formatRegistrationClose } from "@/lib/formatEventWhen";
import { eventDetailPayload, type PublicEvent } from "@/lib/eventDetail";
import type { DetailPhase } from "@/lib/eventPhase";
import { pickLocalized } from "@/lib/localized";
import { registrationCopyFromContents } from "@/lib/registrationCopy";
import { getEventBySlug, getEvents, getSiteContents } from "@/services/api";
import type { Event } from "@/types/event";

export const instant = false;

const registerClass =
  "inline-flex min-h-11 items-center justify-center rounded-full border border-[#9D3F5B] bg-[#9D3F5B] px-6 text-sm font-semibold leading-relaxed tracking-normal text-white transition-[background-color,color,border-color] duration-300 hover:bg-white hover:text-[#9D3F5B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9D3F5B] sm:px-8";

const backClass =
  "inline-flex min-h-11 items-center justify-center rounded-full border border-[#F28B82] bg-white px-6 text-sm font-semibold leading-relaxed tracking-normal text-[#9D3F5B] transition-[background-color,color,border-color] duration-300 hover:border-[#9D3F5B] hover:bg-[#9D3F5B] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F28B82] sm:px-8";

const statusClass: Record<DetailPhase, string> = {
  upcoming: "bg-[#F6C89F] text-[#3B102E]",
  full: "bg-[#DC2626] text-white",
  closed: "bg-[#F6C89F] text-[#3B102E]",
  past: "bg-[#DC2626] text-white",
};

const heroBreaks = ["แต่ต้องลงทะเบียนเพื่อรับที่นั่ง", "เหมาะกับคนที่อยากฟังดนตรีแบบใกล้ชิด"];

function heroDescription(value: string) {
  const rich = /<\/?(p|h2|h3|strong|b|em|ul|ol|li|a|br)\b/i.test(value);
  return heroBreaks.reduce((text, phrase) => {
    if (!text.includes(phrase)) return text;
    if (rich) {
      if (text.includes(`<br>${phrase}`) || text.includes(`<br />${phrase}`)) return text;
      return text.replace(phrase, `<br>${phrase}`);
    }
    if (text.includes(`\n${phrase}`)) return text;
    return text.replace(phrase, `\n${phrase}`);
  }, value);
}

const statusMessage = {
  upcoming: "statusUpcoming",
  full: "statusFull",
  closed: "statusClosed",
  past: "statusPast",
} as const;

const phaseNote = {
  full: "statusFullNote",
  closed: "statusClosedNote",
  past: "statusPastNote",
} as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const locale = await getLocale();
  if (!hasLocale(routing.locales, locale)) return {};
  try {
    const event = await getEventBySlug(slug);
    if (!event) return {};
    return { title: pickLocalized(event, "title", locale as Locale) };
  } catch {
    return {};
  }
}

export default function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<EventDetailFallback />}>
      <EventDetailContent params={params} />
    </Suspense>
  );
}

function EventDetailFallback() {
  return (
    <main
      aria-busy="true"
      className="min-h-[calc(100svh-3.5rem)] flex-1 bg-[#FCE8E8] md:min-h-[calc(100svh-4rem)]"
    />
  );
}

async function EventDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const locale = await getLocale();
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  await connection();
  // eslint-disable-next-line react-hooks/purity -- request time, after connection()
  const now = Date.now();
  const [currentResult, events, contents, badges, eventsCopy, home, detail, format] = await Promise.all([
    getEventBySlug(slug)
      .then((event) => ({ ok: true as const, event }))
      .catch(() => ({ ok: false as const, event: null })),
    getEvents().catch(() => [] as Event[]),
    getSiteContents(locale as Locale, "event_detail"),
    getTranslations("badges"),
    getTranslations("events"),
    getTranslations("homePage"),
    getTranslations("eventDetail"),
    getFormatter(),
  ]);

  const current = currentResult.event ?? events.find((item) => item.slug === slug) ?? null;
  if (!current) {
    if (!currentResult.ok && events.length === 0) {
      throw new Error("Backend event request failed");
    }
    notFound();
  }

  const listed = events.some((item) => item.slug === current.slug) ? events : [current, ...events];
  const detailPayload = eventDetailPayload(listed, slug, locale, now);
  if (!detailPayload?.event) {
    notFound();
  }

  const event = detailPayload.event;
  const related = detailPayload.related;
  const formCopy = registrationCopyFromContents(contents, locale as Locale);

  const when = formatEventWhen(
    (date, options) => format.dateTime(date, options),
    event.start_at,
    event.end_at,
  );
  const closesLine = eventsCopy(
    "registrationCloses",
    formatRegistrationClose(
      (date, options) => format.dateTime(date, options),
      event.registration_close_at,
    ),
  );
  const relatedCloses = (closeAt: string) =>
    eventsCopy(
      "registrationCloses",
      formatRegistrationClose((date, options) => format.dateTime(date, options), closeAt),
    );
  const start = new Date(event.start_at);
  const end = new Date(event.end_at);
  const dateLabel = format.dateTime(start, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const timeLabel = `${format.dateTime(start, { timeStyle: "short" })} – ${format.dateTime(end, { timeStyle: "short" })}`;
  const registeredLine = eventsCopy("registered", {
    count: event.registered_count,
    capacity: event.capacity,
  });
  const taken = Math.min(event.registered_count, event.capacity);
  const percent = event.capacity === 0 ? 0 : Math.round((taken / event.capacity) * 100);
  const seatHeadline =
    event.phase === "past" ? detail("statusPast") : eventsCopy("spotsLeft", { count: event.seats_remaining });

  const relatedMeta = (item: PublicEvent) => {
    if (item.phase === "past") return badges("past");
    if (item.phase === "full") return badges("full");
    if (item.phase === "closed") return badges("registrationClosed");
    return eventsCopy("spotsLeft", { count: item.seats_remaining });
  };
  const bandPad = "py-12 md:py-16";
  const stickyBandPad = "pt-12 pb-36 md:pt-16 md:pb-16";

  return (
    <main className="flex-1">
      <EventCover src={event.cover_image} />

      <section className="bg-[#FCE8E8]">
        <Shell>
          <header className="mx-auto max-w-3xl pt-6 pb-10 text-center md:pt-8 md:pb-14 lg:pt-10 lg:pb-16">
            <h1 className="text-[clamp(2.25rem,5vw,3.75rem)] leading-relaxed font-extrabold tracking-normal text-[#5B1D48]">
              {event.title}
            </h1>

            <p className="mt-3 flex flex-col items-center gap-2 text-sm leading-relaxed tracking-normal text-[#1E1B24] sm:flex-row sm:flex-wrap sm:justify-center sm:gap-x-3 md:text-base">
              <span className="inline-flex items-center gap-2">
                <Calendar className="size-4 shrink-0 text-[#AA4465]" aria-hidden />
                {when}
              </span>
              <span aria-hidden className="hidden text-[#AA4465]/40 sm:inline">
                |
              </span>
              <span className="inline-flex items-center gap-2">
                <MapPin className="size-4 shrink-0 text-[#AA4465]" aria-hidden />
                {event.location}
              </span>
            </p>

            <RichText value={heroDescription(event.description)} />
          </header>
        </Shell>
      </section>

      <section className="bg-[#FDF6EE] py-10 md:py-14 lg:py-16">
        <Shell>
          <div className="grid items-stretch gap-6 md:grid-cols-2 md:gap-8 lg:gap-10">
            <section className="flex h-full flex-col">
              <h2 className="text-2xl leading-relaxed font-bold tracking-normal text-[#5B1D48] md:text-3xl">
                {detail("timeLocation")}
              </h2>

              <div className="mt-6 space-y-5">
                <div className="flex items-start gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#FDECEB] text-[#AA4465]">
                    <Calendar className="size-5" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="leading-relaxed font-semibold tracking-normal text-[#1E1B24]">
                      {dateLabel}
                    </p>
                    <p className="leading-relaxed tracking-normal text-[#4B4652]">{timeLabel}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#FDECEB] text-[#AA4465]">
                    <MapPin className="size-5" aria-hidden />
                  </span>
                  <p className="min-w-0 pt-1.5 leading-relaxed font-semibold tracking-normal break-words text-[#1E1B24]">
                    {event.location}
                  </p>
                </div>

                <div className="flex items-start gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#FDECEB] text-[#AA4465]">
                    <Clock className="size-5" aria-hidden />
                  </span>
                  <p className="min-w-0 pt-1.5 leading-relaxed font-semibold tracking-normal text-[#1E1B24]">
                    {closesLine}
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <div className="flex items-start gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#FDECEB] text-[#AA4465]">
                    <Users className="size-5" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="leading-relaxed font-semibold tracking-normal text-[#5B1D48]">
                      {seatHeadline}
                    </p>
                    <p className="leading-relaxed tracking-normal text-[#4B4652]">{registeredLine}</p>
                  </div>
                </div>

                {event.capacity > 0 ? (
                  <div
                    className="mt-4 h-2.5 overflow-hidden rounded-full bg-[#FDECEB]"
                    role="meter"
                    aria-valuenow={taken}
                    aria-valuemin={0}
                    aria-valuemax={event.capacity}
                    aria-label={registeredLine}
                  >
                    <div
                      className="h-full rounded-full bg-[#AA4465]"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                ) : null}
              </div>
            </section>

              <EventMap
                location={event.location}
                mapUrl={event.map_url}
                locale={locale as Locale}
                mapLabel={detail("mapLabel")}
              />
            </div>

            <div className="mt-10 flex flex-col items-stretch justify-center gap-3 md:mt-12 sm:flex-row sm:items-center">
              {event.can_register ? (
                <a href="#register" className={registerClass}>
                  {home("register")}
                </a>
              ) : null}
              <Link href="/events" className={backClass}>
                {detail("backToEvents")}
              </Link>
            </div>
        </Shell>
      </section>

      <section
        className={`bg-gradient-to-b from-[#FFF5F4] via-[#FDECEB] to-[#FBE4E1] ${
          related.length > 0 || !event.can_register ? bandPad : stickyBandPad
        }`}
      >
        <Shell>
          {event.can_register ? (
            <>
              <p className="mb-6 text-center text-base leading-relaxed tracking-normal text-[#5B1D48] md:text-lg">
                {closesLine}
              </p>
              <EventRegistrationForm
                id="register"
                framed
                slug={event.slug}
                eventTitle={event.title}
                seatsRemaining={event.seats_remaining}
                heading={formCopy.formTitle}
                intro={formCopy.formIntro}
                copy={formCopy}
              />
            </>
          ) : (
            <section
              id="register"
              className="scroll-mt-28 rounded-2xl bg-white px-6 py-10 text-center shadow-sm md:px-10"
            >
              <p
                className={`inline-flex rounded-full font-semibold tracking-normal ${
                  event.phase === "past" || event.phase === "full"
                    ? "bg-[#DC2626] px-5 py-2 text-base text-white md:text-lg"
                    : `px-4 py-1.5 text-sm ${statusClass[event.phase]}`
                }`}
              >
                {detail(statusMessage[event.phase])}
              </p>
              <p
                className={`mx-auto mt-4 max-w-xl leading-relaxed tracking-normal text-[#1E1B24] ${
                  event.phase === "past" ? "text-lg font-medium md:text-xl" : "text-base md:text-lg"
                }`}
              >
                {event.phase === "upcoming" ? null : detail(phaseNote[event.phase])}
              </p>
              <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed tracking-normal text-[#5B1D48] md:text-lg">
                {closesLine}
              </p>
            </section>
          )}

        </Shell>
      </section>

      {related.length > 0 ? (
        <section className={`bg-[#FCE8E8] ${event.can_register ? stickyBandPad : bandPad}`}>
          <Shell>
            <h2 className="text-center text-[clamp(1.75rem,3vw,2.75rem)] leading-relaxed font-extrabold tracking-normal text-[#5B1D48]">
              {detail("relatedTitle")}
            </h2>
            <ul className="mt-8 grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-8 lg:grid-cols-3 lg:gap-10">
              {related.map((item) => (
                <li key={item.id} className="h-full">
                  <EventCard
                    title={item.title}
                    image={item.cover_image}
                    when={formatEventWhen(
                      (date, options) => format.dateTime(date, options),
                      item.start_at,
                      item.end_at,
                    )}
                    location={item.location}
                    closes={relatedCloses(item.registration_close_at)}
                    badge={badges("free")}
                    meta={relatedMeta(item)}
                    detailsHref={`/events/${item.slug}`}
                    registerHref={`/events/${item.slug}#register`}
                    detailsLabel={home("details")}
                    registerLabel={home("register")}
                    canRegister={item.can_register}
                    registration={
                      item.can_register
                        ? {
                            slug: item.slug,
                            title: item.title,
                            when: formatEventWhen(
                              (date, options) => format.dateTime(date, options),
                              item.start_at,
                              item.end_at,
                            ),
                            location: item.location,
                            seatsRemaining: item.seats_remaining,
                          }
                        : undefined
                    }
                    borderless
                  />
                </li>
              ))}
            </ul>
          </Shell>
        </section>
      ) : null}

      {event.can_register ? (
        <StickyRegister label={home("register")} className={registerClass} />
      ) : null}
    </main>
  );
}
