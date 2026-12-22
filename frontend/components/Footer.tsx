import { getTranslations } from "next-intl/server";
import { Logo } from "@/components/Logo";
import { Link } from "@/i18n/navigation";
import { Shell } from "@/components/Shell";

const columnRule = "lg:border-s lg:border-white/20 lg:px-6 min-[1440px]:px-8";
const headingClass = "text-sm leading-relaxed font-bold tracking-normal uppercase";
const copyClass = "text-base leading-relaxed font-medium tracking-normal";

export async function Footer({
  brand,
  logoSrc,
  homeLabel,
  eventsLabel,
  description,
  address,
  email,
  phone,
  socials,
  copyright,
}: {
  brand: string;
  logoSrc?: string;
  homeLabel?: string;
  eventsLabel?: string;
  description: string;
  address: string;
  email: string;
  phone: string;
  socials: { label: string; href: string }[];
  copyright: string;
}) {
  const t = await getTranslations("footerNav");
  const nav = await getTranslations("nav");
  const homeText = homeLabel?.trim() || nav("home");
  const eventsText = eventsLabel?.trim() || nav("event");

  return (
    <footer id="contact" className="bg-plum text-white">
      <Shell className="py-10 md:py-12 lg:py-14">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:gap-8">
          <div className="max-w-sm self-start lg:w-[32%] lg:shrink-0">
            <div className="-mt-4 -mb-3 lg:-mt-5">
              <Logo name={brand} src={logoSrc} large />
            </div>
            {description ? (
              <p className={`mt-4 max-w-xs text-white/80 whitespace-pre-line sm:mt-5 ${copyClass}`}>{description}</p>
            ) : null}
          </div>

          <div className="grid flex-1 gap-8 sm:grid-cols-3 lg:gap-0">
            <section className={columnRule}>
              <h2 className={headingClass}>{t("visit")}</h2>
              {address ? <p className={`mt-4 text-white/80 ${copyClass}`}>{address}</p> : null}
            </section>

            <section className={columnRule}>
              <h2 className={headingClass}>{t("contact")}</h2>
              <ul className={`mt-4 space-y-2 text-white/80 ${copyClass}`}>
                {email ? (
                  <li>
                    <a href={`mailto:${email}`} className="hover:text-peach">
                      <span className="text-white/55">{t("email")}: </span>
                      <span className="break-all">{email}</span>
                    </a>
                  </li>
                ) : null}
                {phone ? (
                  <li>
                    <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="hover:text-peach">
                      <span className="text-white/55">{t("phone")}: </span>
                      {phone}
                    </a>
                  </li>
                ) : null}
              </ul>
              {socials.length > 0 ? (
                <ul className="mt-4 flex flex-wrap gap-2">
                  {socials.map((item) => (
                    <li key={item.label}>
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={item.label}
                        className="inline-flex size-9 items-center justify-center rounded-full border border-white/30 text-white hover:border-peach hover:text-peach"
                      >
                        <SocialGlyph label={item.label} />
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>

            <nav aria-label={t("explore")} className={columnRule}>
              <h2 className={headingClass}>{t("explore")}</h2>
              <ul className={`mt-4 space-y-2 ${copyClass}`}>
                <li>
                  <Link
                    href="/"
                    className="inline-flex min-h-11 items-center tracking-normal text-white/80 hover:text-peach sm:min-h-0"
                  >
                    {homeText}
                  </Link>
                </li>
                <li>
                  <Link
                    href="/events"
                    className="inline-flex min-h-11 items-center tracking-normal text-white/80 hover:text-peach sm:min-h-0"
                  >
                    {eventsText}
                  </Link>
                </li>
                <li>
                  <a
                    href="#contact"
                    className="inline-flex min-h-11 items-center tracking-normal text-white/80 hover:text-peach sm:min-h-0"
                  >
                    {t("contact")}
                  </a>
                </li>
              </ul>
            </nav>
          </div>
        </div>
      </Shell>
      {copyright ? (
        <div className="border-t border-white/15">
          <Shell className={`py-4 text-white/70 ${copyClass}`}>{copyright}</Shell>
        </div>
      ) : null}
    </footer>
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
