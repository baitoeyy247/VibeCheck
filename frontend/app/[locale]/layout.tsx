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
import { pickLocalized, siteContentValue } from "@/lib/localized";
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

  const [messages, contents] = await Promise.all([getMessages(), getSiteContents()]);
  const brand = siteContentValue(contents, "global", "brand_name", locale);
  const text = (page: string, key: string) => siteContentValue(contents, page, key, locale);
  const socials = [
    { label: "Facebook", href: text("footer", "facebook") },
    { label: "Instagram", href: text("footer", "instagram") },
    { label: "LINE", href: text("footer", "line") },
  ].filter((item) => item.href.length > 0);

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
            <RegisterModalProvider>
              <div className="flex min-h-svh flex-col">
                <Header brand={brand} />
                <div className="flex-1">{children}</div>
                <Footer
                  brand={brand}
                  description={text("footer", "description")}
                  address={text("footer", "address")}
                  email={text("footer", "email")}
                  phone={text("footer", "phone")}
                  socials={socials}
                  copyright={text("footer", "copyright")}
                />
              </div>
              <Suspense fallback={null}>
                <OpenEventOptions locale={locale} />
              </Suspense>
            </RegisterModalProvider>
          </SmoothScrollProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

async function OpenEventOptions({ locale }: { locale: string }) {
  if (!hasLocale(routing.locales, locale)) return null;

  await connection();
  // eslint-disable-next-line react-hooks/purity -- request time, after connection()
  const now = Date.now();
  const [events, format] = await Promise.all([getEvents(), getFormatter()]);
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
