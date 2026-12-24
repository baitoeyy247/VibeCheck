import { Suspense } from "react";
import { hasLocale } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Reveal } from "@/components/motion/Reveal";
import { Shell } from "@/components/Shell";
import { routing, type Locale } from "@/i18n/routing";
import { mapEmbedUrl, mapSearchQuery } from "@/lib/mapEmbed";
import { siteContentValue } from "@/lib/localized";
import { getSiteContents } from "@/services/api";

const headingClass = "text-xl font-bold leading-relaxed tracking-normal text-[#5B1D48] md:text-2xl";
const copyClass = "text-base leading-relaxed tracking-normal text-[#1E1B24] md:text-lg";

const socials = [
  { key: "facebook", label: "Facebook" },
  { key: "instagram", label: "Instagram" },
  { key: "line", label: "LINE" },
] as const;

export async function generateMetadata() {
  const locale = await getLocale();
  const t = await getTranslations("contactPage");
  if (!hasLocale(routing.locales, locale)) {
    return { title: t("title") };
  }

  try {
    const contents = await getSiteContents(locale, "contact");
    return { title: siteContentValue(contents, "contact", "banner_title", locale) || t("title") };
  } catch {
    return { title: t("title") };
  }
}

function contactMapSrc(embedValue: string, address: string, locale: Locale) {
  const trimmed = embedValue.trim();
  if (trimmed.includes("output=embed") || trimmed.includes("/maps/embed")) return trimmed;
  const query = trimmed ? mapSearchQuery(trimmed, address) : address;
  return mapEmbedUrl(query, locale);
}

export default async function ContactPage() {
  const locale = await getLocale();
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  return (
    <Suspense fallback={<ContactFallback />}>
      <ContactContent locale={locale} />
    </Suspense>
  );
}

function ContactFallback() {
  return <main className="flex-1 bg-[#FDF6EE]" aria-busy="true" />;
}

async function ContactContent({ locale }: { locale: Locale }) {
  const [t, contents, footerContents] = await Promise.all([
    getTranslations("contactPage"),
    getSiteContents(locale as Locale, "contact"),
    getSiteContents(locale as Locale, "footer"),
  ]);
  const value = (key: string) => siteContentValue(contents, "contact", key, locale as Locale);
  const footerValue = (key: string) =>
    siteContentValue(footerContents, "footer", key, locale as Locale);
  const title = value("banner_title") || t("title");
  const subtitle = value("banner_subtitle") || t("subtitle");
  const addressLabel = value("address_label") || t("address");
  const contactLabel = value("contact_label") || t("contact");
  const phoneLabel = value("phone_label") || t("phone");
  const emailLabel = value("email_label") || t("email");
  const hoursLabel = value("hours_label") || t("hours");
  const socialLabel = value("social_label") || t("social");
  const mapLabel = value("map_label") || t("map");
  const subtitleLines = subtitle
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const address = value("address");
  const phone = value("phone");
  const email = value("email");
  const hours = value("hours");
  const mapSrc = contactMapSrc(value("map_embed_url"), address, locale as Locale);
  const links = socials.flatMap((item) => {
    const href = value(item.key) || footerValue(item.key);
    return href ? [{ ...item, href }] : [];
  });

  return (
    <main className="flex-1 bg-[#FDF6EE]">
      <Reveal>
        <section className="relative isolate flex w-full flex-col items-center justify-center overflow-hidden rounded-none bg-[#1E1B24]">
          <Image
            src="/images/gvillage-concert-013.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-[#9D3F5B]/60" />
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-black/25" />
          <Shell>
            <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center justify-center py-14 text-center md:py-16">
              <h1 className="text-3xl font-black leading-relaxed tracking-normal text-white sm:text-4xl md:text-5xl">
                {title}
              </h1>
              {subtitleLines.length > 0 ? (
                <p className="mt-4 w-full text-sm font-medium leading-relaxed tracking-normal text-white sm:text-base md:text-lg">
                  {subtitleLines.map((line) => (
                    <span key={line} className="block whitespace-nowrap">
                      {line}
                    </span>
                  ))}
                </p>
              ) : null}
            </div>
          </Shell>
        </section>
      </Reveal>

      <section className="py-12 md:py-16">
        <Shell>
          <div className="grid grid-cols-1 items-start gap-10 md:grid-cols-12 md:gap-8 lg:gap-12">
            <Reveal className="order-1 md:col-span-5 lg:col-span-4">
              <div className="space-y-8">
                {address ? (
                  <div>
                    <h2 className={headingClass}>{addressLabel}</h2>
                    <p className={`mt-3 whitespace-pre-line ${copyClass}`}>{address}</p>
                  </div>
                ) : null}

                {phone || email || hours ? (
                  <div>
                    <h2 className={headingClass}>{contactLabel}</h2>
                    <ul className="mt-3 flex flex-col gap-y-3">
                      {phone ? (
                        <li className="flex min-h-11 min-w-0 flex-wrap items-baseline gap-x-3">
                          <span className="shrink-0 text-sm font-semibold leading-relaxed tracking-normal text-[#5B1D48] md:text-base">
                            {phoneLabel}
                          </span>
                          <a
                            href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                            className="text-base leading-relaxed tracking-normal text-[#9D3F5B] underline decoration-[#9D3F5B]/40 underline-offset-4 hover:decoration-[#9D3F5B] md:text-lg"
                          >
                            {phone}
                          </a>
                        </li>
                      ) : null}
                      {email ? (
                        <li className="flex min-h-11 min-w-0 flex-wrap items-baseline gap-x-3">
                          <span className="shrink-0 text-sm font-semibold leading-relaxed tracking-normal text-[#5B1D48] md:text-base">
                            {emailLabel}
                          </span>
                          <a
                            href={`mailto:${email}`}
                            className="text-base leading-relaxed tracking-normal text-[#9D3F5B] underline decoration-[#9D3F5B]/40 underline-offset-4 hover:decoration-[#9D3F5B] md:text-lg"
                          >
                            {email}
                          </a>
                        </li>
                      ) : null}
                      {hours ? (
                        <li className="flex min-h-11 min-w-0 flex-wrap items-baseline gap-x-3">
                          <span className="shrink-0 text-sm font-semibold leading-relaxed tracking-normal text-[#5B1D48] md:text-base">
                            {hoursLabel}
                          </span>
                          <span className={copyClass}>{hours}</span>
                        </li>
                      ) : null}
                    </ul>
                  </div>
                ) : null}

                {links.length > 0 ? (
                  <div>
                    <h2 className={headingClass}>{socialLabel}</h2>
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {links.map((item) => (
                        <li key={item.key}>
                          <a
                            href={item.href}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={item.label}
                            className="inline-flex size-9 items-center justify-center rounded-full border border-[#5B1D48]/40 text-[#5B1D48] transition-colors duration-300 hover:border-peach hover:text-peach"
                          >
                            <SocialGlyph label={item.label} />
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            </Reveal>

            <Reveal className="order-2 min-w-0 md:col-span-7 lg:col-span-8">
              <aside aria-label={mapLabel} className="flex w-full flex-col">
                <div className="mx-auto w-full max-w-[640px] lg:max-w-[720px]">
                <h2 className={`${headingClass} pl-4`}>{mapLabel}</h2>
                <div className="mt-4 aspect-[3/2] w-full overflow-hidden rounded-none border border-[#5B1D48]/15 bg-[#F7EEEC]">
                  {mapSrc ? (
                    <iframe
                      title={address ? `${mapLabel}: ${address}` : mapLabel}
                      src={mapSrc}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      allowFullScreen
                      className="h-full w-full rounded-none border-0"
                    />
                  ) : null}
                </div>
                </div>
              </aside>
            </Reveal>
          </div>
        </Shell>
      </section>
    </main>
  );
}

function SocialGlyph({ label }: { label: string }) {
  if (label === "Facebook") {
    return (
      <svg viewBox="0 0 24 24" className="size-4" aria-hidden fill="currentColor">
        <path d="M14.5 8.5V6.8c0-.7.5-1.1 1.2-1.1H17V3h-2.1C12.4 3 11 4.5 11 6.7v1.8H9v2.7h2V21h3v-9.8h2.3l.4-2.7h-2.7z" />
      </svg>
    );
  }
  if (label === "Instagram") {
    return (
      <svg viewBox="0 0 24 24" className="size-4" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="4" y="4" width="16" height="16" rx="4" />
        <circle cx="12" cy="12" r="3.5" />
        <circle cx="17.2" cy="6.8" r="0.8" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden fill="currentColor">
      <path d="M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.922.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314" />
    </svg>
  );
}
