"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Calendar, Clock, MapPin } from "lucide-react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { Countdown } from "@/components/home/Countdown";
import { RegisterButton } from "@/components/registration/RegisterModal";
import { Shell } from "@/components/Shell";
import { Link } from "@/i18n/navigation";
import type { RegisterEventOption } from "@/lib/registerEvent";

const ease = [0.22, 1, 0.36, 1] as const;

const detailsButton =
  "inline-flex min-h-11 items-center justify-center rounded-full border border-coral bg-white/10 px-5 text-sm font-semibold text-white backdrop-blur-sm transition-[background-color,color,border-color] duration-300 hover:bg-coral hover:text-plum focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

const registerButton =
  "inline-flex min-h-11 items-center justify-center rounded-full border border-peach bg-peach px-5 text-sm font-semibold text-plum transition-[background-color,color,border-color] duration-300 hover:border-plum hover:bg-plum hover:text-peach focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-peach";

function ExcerptLines({ text }: { text: string }) {
  const phrase = "วงอินดี้และนักร้องรับเชิญ";
  const at = text.indexOf(phrase);
  if (at <= 0) return text;

  return (
    <>
      {text.slice(0, at)}
      <br className="sm:hidden" />
      {text.slice(at)}
    </>
  );
}

type FeaturedEvent = {
  title: string;
  excerpt: string;
  when: string;
  location: string;
  closes: string;
  spots: string;
  image: string;
  startsAt: string;
  detailsHref: string;
  registration: RegisterEventOption | null;
};

export function HeroBanner({ event }: { event: FeaturedEvent | null }) {
  const heading = event?.title || "VibeCheck";
  const blurb = event?.excerpt?.trim() || "";
  const t = useTranslations("homePage");
  const badges = useTranslations("badges");
  const reduce = useReducedMotion() === true;
  const column = reduce
    ? undefined
    : {
        hidden: {},
        show: { transition: { staggerChildren: 0.08 } },
      };
  const item = reduce
    ? undefined
    : {
        hidden: { opacity: 0, y: 12 },
        show: { opacity: 1, y: 0, transition: { duration: 0.45, ease } },
      };

  return (
    <section className="group relative isolate flex min-h-[calc(100svh-3.5rem)] w-full flex-col items-center justify-center overflow-hidden bg-[#1E1B24] md:min-h-[calc(100svh-4rem)]">
      {event?.image ? (
        <Image
          src={event.image}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      ) : null}
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-br from-[#1E1B24]/80 via-[#1E1B24]/65 to-[#5B1D48]/50"
      />

      <Shell className="relative flex w-full flex-col justify-center py-10 md:py-12">
        <motion.div
          className="grid w-full items-center gap-10 md:grid-cols-[minmax(0,1.32fr)_minmax(16.5rem,0.78fr)] md:gap-8 lg:gap-16 min-[1440px]:gap-20"
          initial={reduce ? false : "hidden"}
          animate="show"
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: reduce ? 0 : 0.1, delayChildren: 0.04 } },
          }}
        >
          <motion.div variants={column} className="min-w-0">
            <motion.h1
              variants={item}
              className="text-[clamp(2rem,4.2vw,3.75rem)] leading-[1.08] font-extrabold tracking-normal text-balance text-white"
            >
              {heading}
            </motion.h1>
            {blurb ? (
              <motion.p variants={item} className="mt-4 max-w-xl text-base leading-7 text-white/85 md:text-lg max-sm:text-balance">
                <ExcerptLines text={blurb} />
              </motion.p>
            ) : null}
            {event ? (
              <motion.div variants={item} className="mt-5 space-y-2 text-sm text-white md:text-base">
                <p className="flex items-start gap-2">
                  <Calendar className="mt-0.5 size-4 shrink-0 text-peach" aria-hidden />
                  <span>{event.when}</span>
                </p>
                <p className="flex items-start gap-2">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-peach" aria-hidden />
                  <span>{event.location}</span>
                </p>
                {event.closes ? (
                  <p className="flex items-start gap-2">
                    <Clock className="mt-0.5 size-4 shrink-0 text-peach" aria-hidden />
                    <span>{event.closes}</span>
                  </p>
                ) : null}
              </motion.div>
            ) : null}
            {event ? (
              <motion.div variants={item} className="mt-5 flex flex-wrap items-center gap-2">
                <span className="inline-flex rounded-full bg-[#22C55E] px-3 py-1 text-xs font-semibold whitespace-nowrap text-white">
                  {badges("free")}
                </span>
                {event.spots ? (
                  <span className="inline-flex rounded-full bg-[#1E1B24]/60 px-3 py-1 text-xs font-semibold whitespace-nowrap text-white backdrop-blur-sm">
                    {event.spots}
                  </span>
                ) : null}
              </motion.div>
            ) : null}
            {event ? (
              <motion.div variants={item} className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Link href={event.detailsHref} className={detailsButton}>
                  {t("details")}
                </Link>
                {event.registration ? (
                  <RegisterButton event={event.registration} className={registerButton}>
                    {t("register")}
                  </RegisterButton>
                ) : null}
              </motion.div>
            ) : null}
          </motion.div>

          {event ? (
            <motion.div variants={item} className="min-w-0">
              <p className="mb-4 text-sm font-medium text-white/85 md:text-base">{t("countdown")}</p>
              <Countdown
                startsAt={event.startsAt}
                labels={{
                  days: t("days"),
                  hours: t("hours"),
                  minutes: t("minutes"),
                  seconds: t("seconds"),
                  started: t("started"),
                }}
              />
            </motion.div>
          ) : null}
        </motion.div>
      </Shell>
    </section>
  );
}
