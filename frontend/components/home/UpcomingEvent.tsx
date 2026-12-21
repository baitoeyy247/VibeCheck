"use client";

import { Calendar, Clock, MapPin, Users } from "lucide-react";
import Image from "next/image";
import { RegisterButton } from "@/components/registration/RegisterModal";
import { Link } from "@/i18n/navigation";
import type { RegisterEventOption } from "@/lib/registerEvent";

const detailsClass =
  "inline-flex min-h-11 items-center justify-center rounded-full border border-coral bg-white px-3.5 text-sm font-semibold text-primary transition-[background-color,color,border-color] duration-300 hover:border-primary hover:bg-primary hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral";

const registerClass =
  "inline-flex min-h-11 items-center justify-center rounded-full border border-primary bg-primary px-3.5 text-sm font-semibold text-white transition-[background-color,color,border-color] duration-300 hover:bg-white hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

const statusClass =
  "inline-flex min-h-11 items-center justify-center rounded-full bg-[#F6C89F] px-3.5 text-center text-sm font-semibold leading-snug tracking-normal text-[#3B102E]";

export function UpcomingEvent({
  title,
  image,
  when,
  location,
  closes,
  badge,
  meta,
  detailsHref,
  detailsLabel,
  registerLabel,
  registration,
}: {
  title: string;
  image: string;
  when: string;
  location: string;
  closes: string;
  badge: string;
  meta: string;
  detailsHref: string;
  detailsLabel: string;
  registerLabel: string;
  registration: RegisterEventOption | null;
}) {
  return (
    <article className="group relative flex h-full cursor-pointer flex-col transition-transform duration-300 hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <div className="relative aspect-[4/3] overflow-hidden bg-background">
        <Image
          src={image}
          alt=""
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
        <span className="absolute top-3 left-3 rounded-full bg-[#22C55E] px-3 py-1 text-xs font-semibold whitespace-nowrap text-white">
          {badge}
        </span>
      </div>
      <div className="mt-4 flex flex-1 flex-col gap-4 text-left">
        <h3 className="text-xl font-bold tracking-normal text-balance text-[#1E1B24] sm:text-2xl">
          {title}
        </h3>
        <div className="space-y-2 text-sm leading-relaxed tracking-normal text-[#4B4652]">
          <p className="flex items-start gap-2">
            <Calendar className="mt-0.5 size-4 shrink-0 text-[#AA4465]" aria-hidden />
            <span>{when}</span>
          </p>
          <p className="flex items-start gap-2">
            <MapPin className="mt-0.5 size-4 shrink-0 text-[#AA4465]" aria-hidden />
            <span>{location}</span>
          </p>
          {closes ? (
            <p className="flex items-start gap-2">
              <Clock className="mt-0.5 size-4 shrink-0 text-[#AA4465]" aria-hidden />
              <span>{closes}</span>
            </p>
          ) : null}
          <p className="flex items-start gap-2">
            <Users className="mt-0.5 size-4 shrink-0 text-[#AA4465]" aria-hidden />
            <span>{meta}</span>
          </p>
        </div>
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-black/10 pt-4">
          <Link
            href={detailsHref}
            className="inline-flex rounded-full after:absolute after:inset-0 after:z-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral"
          >
            <span className={`relative z-10 ${detailsClass}`}>{detailsLabel}</span>
          </Link>
          {registration ? (
            <RegisterButton event={registration} className={`relative z-10 ${registerClass}`}>
              {registerLabel}
            </RegisterButton>
          ) : (
            <span className={`relative z-10 ${statusClass}`} onClick={(click) => click.stopPropagation()}>
              {meta}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
