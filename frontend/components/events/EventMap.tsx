import { MapPin } from "lucide-react";
import type { Locale } from "@/i18n/routing";
import { mapEmbedUrl, mapSearchQuery } from "@/lib/mapEmbed";

export function EventMap({
  location,
  mapUrl,
  locale,
  mapLabel,
}: {
  location: string;
  mapUrl: string;
  locale: Locale;
  mapLabel: string;
}) {
  const query = mapSearchQuery(mapUrl, location);
  const embedSrc = mapEmbedUrl(query, locale);

  return (
    <aside
      aria-label={mapLabel}
      className="relative h-[280px] w-full self-start overflow-hidden rounded-none border border-[#5B1D48]/15 bg-[#F7EEEC] shadow-sm sm:h-[320px] md:h-full md:min-h-0 md:self-stretch"
    >
      {embedSrc ? (
        <iframe
          title={location ? `${mapLabel}: ${location}` : mapLabel}
          src={embedSrc}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
          className="absolute inset-0 h-full w-full rounded-none border-0"
        />
      ) : (
        <div className="relative flex h-full flex-col items-center justify-center gap-4 px-6 py-10 text-center">
          <svg
            aria-hidden
            viewBox="0 0 400 320"
            preserveAspectRatio="xMidYMid slice"
            className="absolute inset-0 h-full w-full"
          >
            <rect width="400" height="320" fill="#F7EEEC" />
            <rect x="28" y="36" width="92" height="70" rx="16" fill="#F3E0DC" />
            <rect x="248" y="168" width="110" height="78" rx="16" fill="#F3E0DC" />
            <path
              d="M0 78H400M0 158H400M0 238H400M92 0V320M188 0V320M286 0V320"
              stroke="#E4CFCB"
              strokeWidth="7"
            />
            <path d="M0 118H400M214 0V320" stroke="#EFE0DC" strokeWidth="16" />
          </svg>
          <span className="relative flex size-14 items-center justify-center rounded-full bg-[#AA4465] text-white shadow-md">
            <MapPin className="size-7" aria-hidden />
          </span>
          <p className="relative max-w-xs text-sm leading-relaxed font-semibold tracking-normal text-[#5B1D48]">
            {location || mapLabel}
          </p>
        </div>
      )}
    </aside>
  );
}
