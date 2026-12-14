import type { Metadata } from "next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import { routing } from "@/i18n/routing";
import { fontEn, fontThai } from "@/lib/fonts";
import { siteContentValue } from "@/lib/localized";
import { getFeaturedEvent, getSiteContents } from "@/services/api";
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

  const [messages, contents, featured] = await Promise.all([
    getMessages(),
    getSiteContents(),
    getFeaturedEvent(),
  ]);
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
            <div className="flex min-h-svh flex-col">
              <Header
                brand={brand}
                registerHref={
                  featured ? `/events/${featured.slug}#register` : "/events"
                }
              />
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
          </SmoothScrollProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
