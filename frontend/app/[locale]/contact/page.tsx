import { hasLocale } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Shell } from "@/components/Shell";
import { routing } from "@/i18n/routing";
import { siteContentValue } from "@/lib/localized";
import { getSiteContents } from "@/services/api";

export async function generateMetadata() {
  const t = await getTranslations("contactPage");
  return { title: t("title") };
}

export default async function ContactPage() {
  const locale = await getLocale();
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const [t, labels, contents] = await Promise.all([
    getTranslations("contactPage"),
    getTranslations("footerNav"),
    getSiteContents(),
  ]);
  const text = (key: string) => siteContentValue(contents, "footer", key, locale);
  const address = text("address");
  const email = text("email");
  const phone = text("phone");

  return (
    <main className="flex-1 bg-gradient-to-b from-[#FFF3F2] to-[#FBE4E1]">
      <Shell className="py-12 md:py-16">
        <h1 className="text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold leading-relaxed tracking-normal text-[#5B1D48]">
          {t("title")}
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed tracking-normal text-[#1E1B24] md:text-lg">
          {t("intro")}
        </p>
        <dl className="mt-8 max-w-xl space-y-4 text-base leading-relaxed tracking-normal text-[#1E1B24]">
          {address ? (
            <div>
              <dt className="font-semibold text-[#5B1D48]">{labels("visit")}</dt>
              <dd>{address}</dd>
            </div>
          ) : null}
          {email ? (
            <div>
              <dt className="font-semibold text-[#5B1D48]">{labels("email")}</dt>
              <dd>
                <a href={`mailto:${email}`} className="text-[#9D3F5B] underline underline-offset-4">
                  {email}
                </a>
              </dd>
            </div>
          ) : null}
          {phone ? (
            <div>
              <dt className="font-semibold text-[#5B1D48]">{labels("phone")}</dt>
              <dd>
                <a
                  href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                  className="text-[#9D3F5B] underline underline-offset-4"
                >
                  {phone}
                </a>
              </dd>
            </div>
          ) : null}
        </dl>
      </Shell>
    </main>
  );
}
