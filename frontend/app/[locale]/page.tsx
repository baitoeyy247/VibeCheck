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

function upcomingButtonHref(value: string) {
  const href = value.trim();
  return href.length > 0 ? href : "/events";
}

function isExternalHref(href: string) {
  return /^https?:\/\//i.test(href);
}

export default async function HomePage() {
  const locale = await getLocale();
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  return (
    <main>
      <Suspense fallback={<HomeLiveFallback />}>
        <HomeLiveEvents locale={locale} />
      </Suspense>
      <Suspense fallback={<HomeCmsFallback />}>
        <HomeCmsSections locale={locale} />
      </Suspense>
    </main>
  );
}

async function HomeCmsSections({ locale }: { locale: Locale }) {
  const contents = await getSiteContents(locale, "home");
  const text = (key: string) => siteContentValue(contents, "home", key, locale);
  const highlights = ([1, 2, 3] as const)
    .map((index) => ({
      label: text(`about_point_${index}_label`),
      text: text(`about_point_${index}`),
    }))
    .filter((item) => item.label.length > 0 || item.text.length > 0);
  const aboutLead = text("about_lead");
  const aboutDetail = text("about_detail");

  return (
    <>
      <AboutSection
        title={text("about_title")}
        body={`${aboutLead}\n\n${aboutDetail}`}
        image={text("about_image")}
        highlights={highlights}
      />

      <CtaBanner
        title={text("cta_title")}
        body={text("cta_body")}
        explore={text("cta_button")}
        contact={text("cta_contact")}
        image={text("cta_image")}
      />
    </>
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
  const [events, badges, eventsCopy, home, format, contents] = await Promise.all([
    getEvents("upcoming").catch(() => []),
    getTranslations("badges"),
    getTranslations("events"),
    getTranslations("homePage"),
    getFormatter(),
    getSiteContents(locale, "home"),
  ]);
  const heading = siteContentValue(contents, "home", "list_heading", locale);
  const viewAllLabel = siteContentValue(contents, "home", "list_button_text", locale) || home("viewAll");
  const viewAllHref = upcomingButtonHref(siteContentValue(contents, "home", "list_button_link", locale));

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
                registration: canRegisterForEvent(featured, now)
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
              {heading}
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
            {isExternalHref(viewAllHref) ? (
              <a href={viewAllHref} className={viewAllClass}>
                {viewAllLabel}
                <ChevronRight className="size-4" aria-hidden />
              </a>
            ) : (
              <Link href={viewAllHref} className={viewAllClass}>
                {viewAllLabel}
                <ChevronRight className="size-4" aria-hidden />
              </Link>
            )}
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

function HomeCmsFallback() {
  return (
    <>
      <section
        aria-busy="true"
        className="min-h-[calc(100svh-3.5rem)] w-full bg-gradient-to-b from-[#FFF4EB] to-[#FDE4CE] md:min-h-[calc(100svh-4rem)]"
      />
      <section
        aria-busy="true"
        className="min-h-[calc(100svh-3.5rem)] w-full bg-[#1E1B24] md:min-h-[calc(100svh-4rem)]"
      />
    </>
  );
}
