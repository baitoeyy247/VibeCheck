import { Calendar, MapPin, Users } from "lucide-react";
import Image from "next/image";
import { Link } from "@/i18n/navigation";

const detailsClass =
  "inline-flex min-h-11 items-center justify-center rounded-full border border-coral bg-white px-3.5 text-sm font-semibold tracking-normal whitespace-nowrap text-primary transition-[background-color,color,border-color] duration-300 hover:border-primary hover:bg-primary hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral";

const registerClass =
  "inline-flex min-h-11 items-center justify-center rounded-full border border-primary bg-primary px-3.5 text-sm font-semibold tracking-normal whitespace-nowrap text-white transition-[background-color,color,border-color] duration-300 hover:bg-white hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

const statusClass =
  "inline-flex min-h-11 items-center justify-center rounded-full bg-[#F6C89F] px-3.5 text-center text-sm font-semibold leading-snug tracking-normal text-[#3B102E]";

export function EventCard({
  title,
  image,
  when,
  location,
  badge,
  meta,
  detailsHref,
  registerHref,
  detailsLabel,
  registerLabel,
  canRegister,
}: {
  title: string;
  image: string;
  when: string;
  location: string;
  badge: string;
  meta: string;
  detailsHref: string;
  registerHref: string;
  detailsLabel: string;
  registerLabel: string;
  canRegister: boolean;
}) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-[0_16px_40px_-28px_rgba(91,29,72,0.4)]">
      <div className="relative aspect-[4/3] overflow-hidden bg-background">
        <Image
          src={image}
          alt=""
          fill
          sizes="(min-width: 1440px) 25vw, (min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
          className="object-cover transition-transform duration-300 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
        <span className="absolute top-3 left-3 rounded-full bg-[#22C55E] px-3 py-1 text-xs font-semibold tracking-normal whitespace-nowrap text-white">
          {badge}
        </span>
      </div>
      <div className="mt-4 flex flex-1 flex-col gap-4 px-4 pb-4 text-left sm:px-5 sm:pb-5">
        <h2 className="text-xl font-bold tracking-normal text-balance text-[#1E1B24] sm:text-2xl">
          {title}
        </h2>
        <div className="space-y-2 text-sm leading-relaxed tracking-normal text-[#4B4652]">
          <p className="flex items-start gap-2">
            <Calendar className="mt-0.5 size-4 shrink-0 text-[#AA4465]" aria-hidden />
            <span>{when}</span>
          </p>
          <p className="flex items-start gap-2">
            <MapPin className="mt-0.5 size-4 shrink-0 text-[#AA4465]" aria-hidden />
            <span>{location}</span>
          </p>
          <p className="flex items-start gap-2">
            <Users className="mt-0.5 size-4 shrink-0 text-[#AA4465]" aria-hidden />
            <span>{meta}</span>
          </p>
        </div>
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-black/10 pt-4">
          <Link href={detailsHref} className={detailsClass}>
            {detailsLabel}
          </Link>
          {canRegister ? (
            <Link href={registerHref} className={registerClass}>
              {registerLabel}
            </Link>
          ) : (
            <span className={statusClass}>{meta}</span>
          )}
        </div>
      </div>
    </article>
  );
}
