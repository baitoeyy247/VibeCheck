import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getFormatter, getMessages, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { RegisterEventList, RegisterModalProvider } from "@/components/registration/RegisterModal";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import { routing } from "@/i18n/routing";
import { canRegisterForEvent } from "@/lib/eventPhase";
import { seatsRemaining } from "@/lib/events";
import { formatEventWhen } from "@/lib/formatEventWhen";
import { fontEn, fontThai } from "@/lib/fonts";
import { chromeCopyFromContents } from "@/lib/chromeCopy";
import { pickLocalized } from "@/lib/localized";
import { registrationCopyFromContents } from "@/lib/registrationCopy";
import { getEvents, getSiteContents } from "@/services/api";
import "../globals.css";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    return {};
  }

  const t = await getTranslations({ locale, namespace: "metadata" });

  return {
    title: {
      default: t("title"),
      template: `%s · ${t("title")}`,
    },
    description: t("description"),
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const messages = await getMessages();

  return (
    <html
      lang={locale}
      className={`${fontEn.variable} ${fontThai.variable} antialiased`}
    >
      <body
        className={`min-h-svh bg-background text-foreground ${
          locale === "en" ? "font-en" : "font-thai"
        }`}
      >
        <NextIntlClientProvider messages={messages}>
          <SmoothScrollProvider>
            <Suspense fallback={<ChromeFallback>{children}</ChromeFallback>}>
              <LiveChrome locale={locale}>{children}</LiveChrome>
            </Suspense>
          </SmoothScrollProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

function ChromeFallback({ children }: { children: React.ReactNode }) {
  return (
    <RegisterModalProvider>
      <div className="flex min-h-svh flex-col">
        <Header brand="VibeCheck" />
        <div className="flex-1">{children}</div>
        <footer id="contact" className="min-h-40 bg-plum" />
      </div>
    </RegisterModalProvider>
  );
}

async function LiveChrome({
  locale,
  children,
}: {
  locale: string;
  children: React.ReactNode;
}) {
  const eventsPromise = getEvents("upcoming").catch(() => []);
  const [headerContents, footerContents, detailContents] = await Promise.all([
    getSiteContents(locale, "header"),
    getSiteContents(locale, "footer"),
    getSiteContents(locale, "event_detail"),
  ]);
  const contents = [...headerContents, ...footerContents, ...detailContents];
  const chrome = chromeCopyFromContents(contents, locale as "th" | "en");
  const registrationCopy = registrationCopyFromContents(contents, locale as "th" | "en");

  return (
    <RegisterModalProvider copy={registrationCopy}>
      <div className="flex min-h-svh flex-col">
        <Header
          brand={chrome.brand}
          logoSrc={chrome.headerLogo}
          navHome={chrome.navHome}
          navEvents={chrome.navEvents}
          ctaLabel={chrome.ctaLabel}
        />
        <div className="flex-1">{children}</div>
        <Footer
          brand={chrome.brand}
          logoSrc={chrome.footerLogo}
          homeLabel={chrome.navHome}
          eventsLabel={chrome.navEvents}
          description={chrome.description}
          address={chrome.address}
          email={chrome.email}
          phone={chrome.phone}
          socials={chrome.socials}
          copyright={chrome.copyright}
        />
      </div>
      <Suspense fallback={null}>
        <OpenEventOptions locale={locale} eventsPromise={eventsPromise} />
      </Suspense>
    </RegisterModalProvider>
  );
}

async function OpenEventOptions({
  locale,
  eventsPromise,
}: {
  locale: string;
  eventsPromise: ReturnType<typeof getEvents>;
}) {
  if (!hasLocale(routing.locales, locale)) return null;

  await connection();
  // eslint-disable-next-line react-hooks/purity -- request time, after connection()
  const now = Date.now();
  const [events, format] = await Promise.all([eventsPromise, getFormatter()]);
  const openEvents = events.filter((event) => canRegisterForEvent(event, now)).map((event) => ({
    slug: event.slug,
    title: pickLocalized(event, "title", locale),
    when: formatEventWhen(
      (date, options) => format.dateTime(date, options),
      event.start_at,
      event.end_at,
    ),
    location: pickLocalized(event, "location", locale),
    seatsRemaining: seatsRemaining(event),
  }));

  return <RegisterEventList events={openEvents} />;
}
