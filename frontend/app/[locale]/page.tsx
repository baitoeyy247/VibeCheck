import { ChevronRight } from "lucide-react";
import { Suspense } from "react";
import { hasLocale } from "next-intl";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { AboutSection } from "@/components/home/AboutSection";
import { CtaBanner } from "@/components/home/CtaBanner";
import { HeroBanner } from "@/components/home/HeroBanner";
import { UpcomingEvent } from "@/components/home/UpcomingEvent";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/Reveal";
import { Shell } from "@/components/Shell";
import { canRegisterForEvent, detailPhase, type DetailPhase } from "@/lib/eventPhase";
import { nextUpcomingEvents, seatsRemaining } from "@/lib/events";
import { formatEventWhen, formatRegistrationClose } from "@/lib/formatEventWhen";
import { pickLocalized, siteContentValue } from "@/lib/localized";
import { Link } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { getEvents, getSiteContents } from "@/services/api";

const viewAllClass =
  "inline-flex min-h-12 items-center justify-center gap-1 rounded-full border border-plum bg-plum px-6 text-sm font-semibold text-white transition-[background-color,color,border-color] duration-300 hover:bg-white hover:text-plum focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum";

export default async function HomePage() {
  const locale = await getLocale();
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const [contents, home] = await Promise.all([
    getSiteContents(),
    getTranslations("homePage"),
  ]);
  const text = (page: string, key: string) => siteContentValue(contents, page, key, locale);
  const highlights = ([1, 2, 3] as const)
    .map((index) => ({
      label: text("about", `point_${index}_label`),
      text: text("about", `point_${index}`),
    }))
    .filter((item) => item.label.length > 0 || item.text.length > 0);

  return (
    <main>
      <Suspense fallback={<HomeLiveFallback />}>
        <HomeLiveEvents locale={locale} />
      </Suspense>

      <AboutSection
        title={home("aboutTitle")}
        body={`${home("aboutLead")}\n\n${home("aboutDetail")}`}
        image={text("about", "image")}
        highlights={highlights}
      />

      <CtaBanner
        title={text("home", "cta_title")}
        body={text("home", "cta_body")}
        explore={text("home", "cta_button") || home("explore")}
        contact={text("home", "cta_contact") || home("contact")}
        image={text("home", "cta_image") || text("about", "image")}
        contactHref="#contact"
      />
    </main>
  );
}

function upcomingMeta(
  phase: DetailPhase,
  seats: number,
  badges: (key: "full" | "registrationClosed") => string,
  spotsLeft: (count: number) => string,
) {
  if (phase === "full") return badges("full");
  if (phase === "closed") return badges("registrationClosed");
  return spotsLeft(seats);
}

async function HomeLiveEvents({ locale }: { locale: Locale }) {
  await connection();
  // eslint-disable-next-line react-hooks/purity -- request time, after connection()
  const now = Date.now();
  const [events, badges, eventsCopy, home, format] = await Promise.all([
    getEvents(),
    getTranslations("badges"),
    getTranslations("events"),
    getTranslations("homePage"),
    getFormatter(),
  ]);

  const featured = events.find((event) => event.is_featured) ?? null;
  const upcoming = nextUpcomingEvents(events, 3, now);
  const when = (start: string, end: string) =>
    formatEventWhen((date, options) => format.dateTime(date, options), start, end);
  const closes = (closeAt: string) => {
    const parts = formatRegistrationClose(
      (date, options) => format.dateTime(date, options),
      closeAt,
    );
    return eventsCopy("registrationCloses", parts);
  };

  return (
    <>
      <HeroBanner
        event={
          featured
            ? {
                title: pickLocalized(featured, "title", locale),
                excerpt: pickLocalized(featured, "excerpt", locale),
                when: when(featured.start_at, featured.end_at),
                location: pickLocalized(featured, "location", locale),
                closes: closes(featured.registration_close_at),
                spots: eventsCopy("spotsLeft", { count: seatsRemaining(featured) }),
                image: featured.cover_image,
                startsAt: featured.start_at,
                detailsHref: `/events/${featured.slug}`,
                registration: canRegisterForEvent(featured)
                  ? {
                      slug: featured.slug,
                      title: pickLocalized(featured, "title", locale),
                      when: when(featured.start_at, featured.end_at),
                      location: pickLocalized(featured, "location", locale),
                      seatsRemaining: seatsRemaining(featured),
                    }
                  : null,
              }
            : null
        }
      />

      <section className="flex min-h-[calc(100svh-3.5rem)] w-full flex-col items-center justify-center bg-gradient-to-b from-[#FFF3F2] to-[#FBE4E1] py-10 md:min-h-[calc(100svh-4rem)] md:py-12">
        <Shell className="w-full">
          <Reveal>
            <h2 className="mx-auto mb-10 text-center text-[clamp(2rem,4vw,3rem)] leading-tight font-extrabold tracking-normal text-[#1E1B24] sm:mb-12">
              {home("upcoming")}
            </h2>
          </Reveal>
          <Stagger className="grid grid-cols-1 gap-12 md:grid-cols-2 md:gap-x-8 md:gap-y-12 lg:grid-cols-3 lg:gap-x-10 min-[1440px]:gap-x-14">
            {upcoming.map((event) => {
              const phase = detailPhase(event, now);
              const seats = seatsRemaining(event);
              const canRegister = phase === "upcoming";
              const title = pickLocalized(event, "title", locale);
              const location = pickLocalized(event, "location", locale);
              const eventWhen = when(event.start_at, event.end_at);
              return (
                <StaggerItem key={event.id}>
                  <UpcomingEvent
                    title={title}
                    image={event.cover_image}
                    when={eventWhen}
                    location={location}
                    closes={closes(event.registration_close_at)}
                    badge={badges("free")}
                    meta={upcomingMeta(
                      phase,
                      seats,
                      (key) => badges(key),
                      (count) => eventsCopy("spotsLeft", { count }),
                    )}
                    detailsHref={`/events/${event.slug}`}
                    detailsLabel={home("details")}
                    registerLabel={home("register")}
                    registration={
                      canRegister
                        ? {
                            slug: event.slug,
                            title,
                            when: eventWhen,
                            location,
                            seatsRemaining: seats,
                          }
                        : null
                    }
                  />
                </StaggerItem>
              );
            })}
          </Stagger>
          <div className="mt-8 flex justify-center md:mt-10 min-[1440px]:mt-12">
            <Link href="/events" className={viewAllClass}>
              {home("viewAll")}
              <ChevronRight className="size-4" aria-hidden />
            </Link>
          </div>
        </Shell>
      </section>
    </>
  );
}

function HomeLiveFallback() {
  return (
    <>
      <section
        aria-busy="true"
        className="min-h-[calc(100svh-3.5rem)] w-full bg-[#1E1B24] md:min-h-[calc(100svh-4rem)]"
      />
      <section
        aria-busy="true"
        className="min-h-[calc(100svh-3.5rem)] w-full bg-gradient-to-b from-[#FFF3F2] to-[#FBE4E1] md:min-h-[calc(100svh-4rem)]"
      />
    </>
  );
}
