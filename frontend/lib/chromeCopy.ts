import type { Locale } from "@/i18n/routing";
import { siteContentValue } from "@/lib/localized";
import type { SiteContent } from "@/types/siteContent";

export type ChromeCopy = {
  brand: string;
  headerLogo: string;
  footerLogo: string;
  navHome: string;
  navEvents: string;
  ctaLabel: string;
  description: string;
  address: string;
  email: string;
  phone: string;
  copyright: string;
  socials: { label: string; href: string }[];
};

export function chromeCopyFromContents(contents: SiteContent[], locale: Locale): ChromeCopy {
  const text = (page: string, key: string) => siteContentValue(contents, page, key, locale);
  const headerLogo = text("header", "logo");

  return {
    brand: text("header", "brand_name") || "VibeCheck",
    headerLogo,
    footerLogo: text("footer", "logo") || headerLogo,
    navHome: text("header", "nav_home"),
    navEvents: text("header", "nav_events"),
    ctaLabel: text("header", "cta_label"),
    description: text("footer", "description"),
    address: text("footer", "address"),
    email: text("footer", "email"),
    phone: text("footer", "phone"),
    copyright: text("footer", "copyright"),
    socials: [
      { label: "Facebook", href: text("footer", "facebook") },
      { label: "Instagram", href: text("footer", "instagram") },
      { label: "LINE", href: text("footer", "line") },
    ].filter((item) => item.href.length > 0),
  };
}
