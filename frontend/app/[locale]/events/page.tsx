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
  await connection();
  const now = Date.now();
  const locale = await getLocale();
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const [events, badges, eventsCopy, pageCopy, format] = await Promise.all([
    getEvents(),
    getTranslations("badges"),
    getTranslations("events"),
    getTranslations("eventsPage"),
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

  let title = pageCopy("title").trim();
  if (!title && locale !== "th") {
    const thaiCopy = await getTranslations({ locale: "th", namespace: "eventsPage" });
    title = thaiCopy("title");
  }

  const items: EventsListingItem[] = events.map((event) => {
    const phase = detailPhase(event, now);
    const seats = seatsRemaining(event);
    return {
      id: event.id,
      slug: event.slug,
      title: pickLocalized(event, "title", locale as Locale),
      when: when(event.start_at, event.end_at),
      location: pickLocalized(event, "location", locale as Locale),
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
        pickLocalized(event, "title", locale as Locale),
        pickLocalized(event, "excerpt", locale as Locale),
        pickLocalized(event, "description", locale as Locale),
        pickLocalized(event, "location", locale as Locale),
      ]
        .join(" ")
        .toLocaleLowerCase(),
      startAt: new Date(event.start_at).getTime(),
    };
  });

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

      <section className="py-8 md:py-12 lg:py-14">
        <Shell>
          <EventsBrowser events={items} />
        </Shell>
      </section>
    </main>
  );
}
