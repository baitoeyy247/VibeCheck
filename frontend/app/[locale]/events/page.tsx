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
import { pickLocalized } from "@/lib/localized";
import { getEvents } from "@/services/api";

const eventsBannerImage = "/images/bsnner-event.jpg";

export async function generateMetadata() {
  const t = await getTranslations("eventsPage");
  return { title: t("title") };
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

  const pageCopy = await getTranslations("eventsPage");
  let title = pageCopy("title").trim();
  if (!title && locale !== "th") {
    const thaiCopy = await getTranslations({ locale: "th", namespace: "eventsPage" });
    title = thaiCopy("title");
  }

  return (
    <main className="flex-1 bg-gradient-to-b from-[#FFF3F2] to-[#FBE4E1]">
      <Reveal>
        <section className="relative flex min-h-48 items-center justify-center overflow-hidden bg-[#1E1B24] md:min-h-56 lg:min-h-64">
          <Image
            src={eventsBannerImage}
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
          <h1 className="relative z-10 mx-auto flex max-w-4xl items-center justify-center px-4 text-center text-[clamp(2.25rem,5vw,3.75rem)] leading-relaxed font-extrabold tracking-normal text-white drop-shadow-sm">
            {title}
          </h1>
        </section>
      </Reveal>

      <Suspense fallback={<EventsListingFallback />}>
        <EventsListing locale={locale} />
      </Suspense>
    </main>
  );
}

async function EventsListing({ locale }: { locale: Locale }) {
  await connection();
  // eslint-disable-next-line react-hooks/purity -- request time, after connection()
  const now = Date.now();
  const [events, badges, eventsCopy, format] = await Promise.all([
    getEvents(),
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
        <EventsBrowser events={items} />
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
