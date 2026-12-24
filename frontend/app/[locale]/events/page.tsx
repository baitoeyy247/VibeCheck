import { Suspense } from "react";
import { hasLocale } from "next-intl";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import Image from "next/image";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { EventsBrowser, type EventsListingItem } from "@/components/events/EventsBrowser";
import { Reveal } from "@/components/motion/Reveal";
import { Shell } from "@/components/Shell";
import { routing, type Locale } from "@/i18n/routing";
import { detailPhase, type DetailPhase } from "@/lib/eventPhase";
import { seatsRemaining } from "@/lib/events";
import { formatEventWhen, formatRegistrationClose } from "@/lib/formatEventWhen";
import { pickLocalized, siteContentValue } from "@/lib/localized";
import { fetchCategories } from "@/lib/backendApi";
import { getEvents, getSiteContents } from "@/services/api";
import type { SiteContent } from "@/types/siteContent";

const eventsBannerFallback = "/images/bsnner-event.jpg";

async function eventsPageContents(locale: string): Promise<SiteContent[]> {
  try {
    return await getSiteContents(locale, "events");
  } catch {
    return [];
  }
}

async function eventsBannerCopy(locale: Locale) {
  const [pageCopy, contents] = await Promise.all([
    getTranslations("eventsPage"),
    eventsPageContents(locale),
  ]);
  const cmsTitle = siteContentValue(contents, "events", "banner_title", locale).trim();
  const cmsSubtitle = siteContentValue(contents, "events", "banner_subtitle", locale).trim();
  const image =
    siteContentValue(contents, "events", "banner_image", locale).trim() || eventsBannerFallback;

  let title = cmsTitle || pageCopy("title").trim();
  let subtitle = cmsSubtitle || pageCopy("subtitle").trim();
  if ((!title || !subtitle) && locale !== "th") {
    const thaiCopy = await getTranslations({ locale: "th", namespace: "eventsPage" });
    if (!title) title = thaiCopy("title");
    if (!subtitle) subtitle = thaiCopy("subtitle");
  }

  return { title, subtitle, image };
}

export async function generateMetadata() {
  const locale = await getLocale();
  if (!hasLocale(routing.locales, locale)) {
    return {};
  }

  const { title, subtitle } = await eventsBannerCopy(locale);
  return {
    title,
    description: subtitle.replace(/\s+/g, " ").trim(),
  };
}

function seatLine(
  phase: DetailPhase,
  seats: number,
  badges: (key: "past" | "full" | "registrationClosed") => string,
  spotsLeft: (count: number) => string,
) {
  if (phase === "past") return badges("past");
  if (phase === "full") return badges("full");
  return phase === "closed" ? badges("registrationClosed") : spotsLeft(seats);
}

export default async function EventsPage() {
  const locale = await getLocale();
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  return (
    <main className="flex-1 bg-gradient-to-b from-[#FFF3F2] to-[#FBE4E1]">
      <Suspense fallback={<EventsBannerFallback />}>
        <EventsBanner locale={locale} />
      </Suspense>

      <Suspense fallback={<EventsListingFallback />}>
        <EventsListing locale={locale} />
      </Suspense>
    </main>
  );
}

async function EventsBanner({ locale }: { locale: Locale }) {
  const { title, image } = await eventsBannerCopy(locale);

  return (
    <Reveal>
      <section className="relative flex min-h-36 items-center justify-center overflow-hidden bg-[#1E1B24] md:min-h-44 lg:min-h-48">
        <Image
          src={image}
          alt=""
          fill
          priority
          sizes="100vw"
          className="h-full w-full object-cover"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-b from-[#5B1D48]/70 via-[#1E1B24]/55 to-[#1E1B24]/75"
        />
        <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center justify-center px-4 py-8 text-center md:py-10">
          <h1 className="text-[clamp(2.25rem,5vw,3.75rem)] leading-relaxed font-extrabold tracking-normal text-white drop-shadow-sm">
            {title}
          </h1>
        </div>
      </section>
    </Reveal>
  );
}

function EventsBannerFallback() {
  return (
    <section
      aria-busy="true"
      className="relative flex min-h-36 items-center justify-center overflow-hidden bg-[#1E1B24] md:min-h-44 lg:min-h-48"
    />
  );
}

async function EventsListing({ locale }: { locale: Locale }) {
  await connection();
  // eslint-disable-next-line react-hooks/purity -- request time, after connection()
  const now = Date.now();
  const [upcomingEvents, pastEvents, categories, badges, eventsCopy, format] = await Promise.all([
    getEvents("upcoming").catch(() => []),
    getEvents("past").catch(() => []),
    fetchCategories().catch(() => []),
    getTranslations("badges"),
    getTranslations("events"),
    getFormatter(),
  ]);

  const when = (start: string, end: string) =>
    formatEventWhen((date, options) => format.dateTime(date, options), start, end);
  const closes = (closeAt: string) => {
    const parts = formatRegistrationClose(
      (date, options) => format.dateTime(date, options),
      closeAt,
    );
    return eventsCopy("registrationCloses", parts);
  };

  const events = [...upcomingEvents, ...pastEvents];
  const items: EventsListingItem[] = events.map((event) => {
    const phase = detailPhase(event, now);
    const seats = seatsRemaining(event);
    return {
      id: event.id,
      slug: event.slug,
      title: pickLocalized(event, "title", locale),
      when: when(event.start_at, event.end_at),
      location: pickLocalized(event, "location", locale),
      closes: closes(event.registration_close_at),
      image: event.cover_image,
      category: event.category,
      categories: (event.categories ?? [{ slug: event.category }]).map((item) => item.slug),
      tab: phase === "past" ? "past" : "upcoming",
      canRegister: phase === "upcoming",
      seatsRemaining: seats,
      meta: seatLine(
        phase,
        seats,
        (key) => badges(key),
        (count) => eventsCopy("spotsLeft", { count }),
      ),
      search: [
        pickLocalized(event, "title", locale),
        pickLocalized(event, "excerpt", locale),
        pickLocalized(event, "description", locale),
        pickLocalized(event, "location", locale),
      ]
        .join(" ")
        .toLocaleLowerCase(),
      startAt: new Date(event.start_at).getTime(),
    };
  });

  return (
    <section className="py-8 md:py-12 lg:py-14">
      <Shell>
        <EventsBrowser events={items} categories={categories} />
      </Shell>
    </section>
  );
}

function EventsListingFallback() {
  return (
    <section className="py-8 md:py-12 lg:py-14" aria-busy="true">
      <Shell>
        <div className="flex flex-col gap-8 md:gap-10">
          <div className="h-11 w-72 max-w-full rounded-full bg-white" />
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-8 lg:grid-cols-3 lg:gap-10 min-[1440px]:grid-cols-4 min-[1440px]:gap-8">
            {Array.from({ length: 8 }, (_, index) => (
              <div key={index} className="aspect-[4/3] bg-white/60" />
            ))}
          </div>
        </div>
      </Shell>
    </section>
  );
}
