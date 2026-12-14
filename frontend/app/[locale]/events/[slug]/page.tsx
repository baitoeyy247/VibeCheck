import { Calendar, MapPin } from "lucide-react";
import { hasLocale } from "next-intl";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Shell } from "@/components/Shell";
import { eventBadgeKey, seatsRemaining } from "@/lib/events";
import { formatEventWhen } from "@/lib/formatEventWhen";
import { pickLocalized } from "@/lib/localized";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { getEventBySlug, getEvents } from "@/services/api";

export async function generateStaticParams() {
  const events = await getEvents();
  return events.map((event) => ({ slug: event.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const locale = await getLocale();
  const event = await getEventBySlug(slug);
  if (!event || !hasLocale(routing.locales, locale)) {
    return {};
  }

  return { title: pickLocalized(event, "title", locale) };
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const locale = await getLocale();
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const [event, badges, eventsCopy, home, nav, format] = await Promise.all([
    getEventBySlug(slug),
    getTranslations("badges"),
    getTranslations("events"),
    getTranslations("homePage"),
    getTranslations("nav"),
    getFormatter(),
  ]);

  if (!event) {
    notFound();
  }

  const title = pickLocalized(event, "title", locale);
  const seats = seatsRemaining(event);

  return (
    <main>
      <section className="relative isolate min-h-72 overflow-hidden bg-plum md:min-h-96 lg:min-h-[28rem]">
        <Image
          src={event.cover_image}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-plum via-plum/60 to-plum/20" />
      </section>
      <Shell className="-mt-16 pb-16 md:-mt-24 md:pb-20 lg:pb-24">
        <article className="rounded-[2rem] bg-surface p-5 shadow-sm md:p-8 lg:p-10 min-[1440px]:p-12">
          <Link href="/events" className="text-sm font-medium text-primary">
            {nav("event")}
          </Link>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="rounded-full bg-peach px-3 py-1 text-xs font-semibold text-plum">
              {badges(eventBadgeKey(event))}
            </span>
            {event.is_featured ? (
              <span className="rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                {badges("featured")}
              </span>
            ) : null}
          </div>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-balance md:text-5xl min-[1440px]:text-6xl">
            {title}
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-muted-foreground md:text-lg">
            {pickLocalized(event, "description", locale)}
          </p>
          <div className="mt-6 space-y-2 text-sm">
            <p className="flex items-start gap-2">
              <Calendar className="mt-0.5 size-4 shrink-0 text-coral" aria-hidden />
              <span>
                {formatEventWhen(
                  (date, options) => format.dateTime(date, options),
                  event.start_at,
                  event.end_at,
                )}
              </span>
            </p>
            <p className="flex items-start gap-2">
              <MapPin className="mt-0.5 size-4 shrink-0 text-coral" aria-hidden />
              <a href={event.map_url} target="_blank" rel="noreferrer" className="underline-offset-4 hover:underline">
                {pickLocalized(event, "location", locale)}
              </a>
            </p>
            <p className="font-medium">
              {event.status === "upcoming"
                ? eventsCopy("spotsLeft", { count: seats })
                : eventsCopy("registered", {
                    count: event.registered_count,
                    capacity: event.capacity,
                  })}
            </p>
          </div>

          <section id="register" className="mt-10 scroll-mt-28 rounded-3xl bg-peach/70 p-5 md:p-8">
            <h2 className="text-2xl font-semibold tracking-tight">{home("register")}</h2>
            <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">
              {home("registerNote", { count: seats })}
            </p>
          </section>
        </article>
      </Shell>
    </main>
  );
}
