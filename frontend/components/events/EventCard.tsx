"use client";

import { Calendar, Clock, MapPin, Users } from "lucide-react";
import Image from "next/image";
import { RegisterButton } from "@/components/registration/RegisterModal";
import { Link } from "@/i18n/navigation";
import type { RegisterEventOption } from "@/lib/registerEvent";

const detailsClass =
  "inline-flex min-h-11 items-center justify-center rounded-full border border-coral bg-white px-3.5 text-sm font-semibold tracking-normal whitespace-nowrap text-primary transition-[background-color,color,border-color] duration-300 hover:border-primary hover:bg-primary hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coral";

const registerClass =
  "inline-flex min-h-11 items-center justify-center rounded-full bg-[#5B1D48] px-3.5 text-sm font-semibold tracking-normal whitespace-nowrap text-white transition-colors duration-300 hover:bg-[#6D2253] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5B1D48]";

const statusClass =
  "inline-flex min-h-11 items-center justify-center rounded-full bg-[#F6C89F] px-3.5 text-center text-sm font-semibold leading-snug tracking-normal text-[#3B102E]";

const plainDetailsClass =
  "inline-flex min-h-11 items-center justify-center rounded-full border border-[#F28B82] bg-white px-4 text-sm font-semibold leading-relaxed tracking-normal whitespace-nowrap text-[#9D3F5B] transition-[background-color,color,border-color] duration-300 hover:border-[#9D3F5B] hover:bg-[#9D3F5B] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F28B82]";

const plainRegisterClass =
  "inline-flex min-h-11 items-center justify-center rounded-full border border-[#9D3F5B] bg-[#9D3F5B] px-4 text-sm font-semibold leading-relaxed tracking-normal whitespace-nowrap text-white transition-[background-color,color,border-color] duration-300 hover:bg-white hover:text-[#9D3F5B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9D3F5B]";

export function EventCard({
  title,
  image,
  when,
  location,
  closes,
  badge,
  meta,
  detailsHref,
  registerHref,
  detailsLabel,
  registerLabel,
  canRegister,
  registration,
  borderless = false,
}: {
  title: string;
  image: string;
  when: string;
  location: string;
  closes: string;
  badge: string;
  meta: string;
  detailsHref: string;
  registerHref: string;
  detailsLabel: string;
  registerLabel: string;
  canRegister: boolean;
  registration?: RegisterEventOption;
  borderless?: boolean;
}) {
  const detailsFace = borderless ? plainDetailsClass : detailsClass;

  return (
    <article
      className={
        borderless
          ? "group relative flex h-full cursor-pointer flex-col transition-transform duration-300 hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
          : "group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm transition-[box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:shadow-md motion-reduce:transition-none motion-reduce:hover:translate-y-0"
      }
    >
      <div
        className={`relative aspect-[4/3] overflow-hidden bg-background ${borderless ? "rounded-none" : ""}`}
      >
        <Image
          src={image}
          alt=""
          fill
          sizes="(min-width: 1440px) 25vw, (min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
        <span
          className={`absolute top-3 left-3 rounded-full px-3 py-1 text-xs font-semibold leading-relaxed tracking-normal whitespace-nowrap text-white ${
            borderless ? "bg-[#16A34A]" : "bg-[#22C55E]"
          }`}
        >
          {badge}
        </span>
      </div>
      <div
        className={
          borderless
            ? "mt-4 flex flex-1 flex-col text-left"
            : "mt-4 flex flex-1 flex-col gap-4 px-4 pb-4 text-left sm:px-5 sm:pb-5"
        }
      >
        <h2
          className={`text-xl leading-relaxed font-bold tracking-normal text-[#1E1B24] sm:text-2xl ${
            borderless ? "mb-4 text-left" : "text-balance"
          }`}
        >
          {title}
        </h2>
        <div className="space-y-2 text-sm leading-relaxed tracking-normal text-[#4B4652]">
          <p className="flex items-start gap-2">
            <Calendar
              className={`mt-0.5 size-4 shrink-0 ${borderless ? "text-[#C96A7B]" : "text-[#AA4465]"}`}
              aria-hidden
            />
            <span>{when}</span>
          </p>
          <p className="flex items-start gap-2">
            <MapPin
              className={`mt-0.5 size-4 shrink-0 ${borderless ? "text-[#C96A7B]" : "text-[#AA4465]"}`}
              aria-hidden
            />
            <span>{location}</span>
          </p>
          {closes ? (
            <p className="flex items-start gap-2">
              <Clock
                className={`mt-0.5 size-4 shrink-0 ${borderless ? "text-[#C96A7B]" : "text-[#AA4465]"}`}
                aria-hidden
              />
              <span>{closes}</span>
            </p>
          ) : null}
          <p className="flex items-start gap-2">
            <Users
              className={`mt-0.5 size-4 shrink-0 ${borderless ? "text-[#C96A7B]" : "text-[#AA4465]"}`}
              aria-hidden
            />
            <span>{meta}</span>
          </p>
        </div>
        <div className="mt-auto">
          <div
            className={
              borderless
                ? "mt-6 flex items-center justify-between gap-3 border-t border-[#E8C8CC] pt-6"
                : "flex items-center justify-between gap-3 border-t border-black/10 pt-4"
            }
          >
            <Link
              href={detailsHref}
              className={`inline-flex rounded-full after:absolute after:inset-0 after:z-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${
                borderless ? "focus-visible:outline-[#F28B82]" : "focus-visible:outline-coral"
              }`}
            >
              <span className={`relative z-10 ${detailsFace}`}>{detailsLabel}</span>
            </Link>
            {canRegister && registration ? (
              <RegisterButton
                event={registration}
                className={`relative z-10 ${borderless ? plainRegisterClass : registerClass}`}
              >
                {registerLabel}
              </RegisterButton>
            ) : canRegister ? (
              <Link
                href={registerHref}
                className={`relative z-10 ${borderless ? plainRegisterClass : registerClass}`}
                onClick={(click) => click.stopPropagation()}
              >
                {registerLabel}
              </Link>
            ) : (
              <span
                className={`relative z-10 ${statusClass}`}
                onClick={(click) => click.stopPropagation()}
              >
                {meta}
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
