"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { motion, useReducedMotion } from "framer-motion";
import { EventCard } from "@/components/events/EventCard";
import { eventCategories, type EventCategory } from "@/types/event";

export type EventsListingItem = {
  id: number;
  slug: string;
  title: string;
  when: string;
  location: string;
  closes: string;
  image: string;
  category: EventCategory;
  tab: "upcoming" | "past";
  meta: string;
  search: string;
  startAt: number;
  canRegister: boolean;
  seatsRemaining: number;
};

const tabs = ["upcoming", "past"] as const;
const pageSize = 9;
const ease = [0.22, 1, 0.36, 1] as const;

function isCategoryFilter(value: string): value is EventCategory | "all" {
  return value === "all" || (eventCategories as readonly string[]).includes(value);
}

export function EventsBrowser({ events }: { events: EventsListingItem[] }) {
  const t = useTranslations("eventsPage");
  const home = useTranslations("homePage");
  const badges = useTranslations("badges");
  const reduce = useReducedMotion() === true;
  const [tab, setTab] = useState<(typeof tabs)[number]>("upcoming");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<EventCategory | "all">("all");
  const [pageState, setPageState] = useState({ key: "", count: pageSize });

  const filtersActive = query.trim().length > 0 || category !== "all";
  const filterKey = `${tab}|${category}|${query}`;
  const shown = pageState.key === filterKey ? pageState.count : pageSize;

  const visible = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    return events
      .filter((event) => {
        if (event.tab !== tab) return false;
        if (category !== "all" && event.category !== category) return false;
        if (needle && !event.search.includes(needle)) return false;
        return true;
      })
      .sort((a, b) => (tab === "past" ? b.startAt - a.startAt : a.startAt - b.startAt));
  }, [category, events, query, tab]);

  const page = visible.slice(0, shown);

  function resetFilters() {
    setQuery("");
    setCategory("all");
  }

  return (
    <div className="flex flex-col gap-8 md:gap-10">
      <div className="flex flex-col gap-4 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between lg:gap-6">
        <div
          role="tablist"
          aria-label={t("statusLabel")}
          className="inline-grid w-fit max-w-full grid-cols-2 gap-1 rounded-full bg-white p-1 ring-1 ring-black/5"
        >
          {tabs.map((item) => {
            const selected = tab === item;
            return (
              <button
                key={item}
                type="button"
                role="tab"
                id={`events-tab-${item}`}
                aria-selected={selected}
                aria-controls="event-results"
                onClick={() => setTab(item)}
                className={`rounded-full px-5 py-1.5 text-center text-sm leading-relaxed tracking-normal whitespace-nowrap transition-colors duration-300 md:px-6 md:py-2 md:text-base ${
                  selected
                    ? "bg-[#F6C89F] font-semibold text-[#3B102E]"
                    : "font-medium text-[#5B1D48]/70 hover:text-[#5B1D48]"
                }`}
              >
                {t(item)}
              </button>
            );
          })}
        </div>

        <div className="grid min-w-0 flex-1 gap-3 md:grid-cols-[minmax(0,1fr)_12.5rem_auto]">
          <div className="relative min-w-0">
            <label htmlFor="event-search" className="sr-only">
              {t("searchLabel")}
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-[#AA4465]"
              aria-hidden
            />
            <input
              id="event-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("searchPlaceholder")}
              autoComplete="off"
              className="h-11 w-full rounded-full border border-black/10 bg-white pr-4 pl-11 text-sm tracking-normal text-[#1E1B24] outline-none placeholder:text-[#5E5668] focus-visible:border-[#AA4465] focus-visible:ring-2 focus-visible:ring-[#AA4465]/30"
            />
          </div>
          <div className="min-w-0">
            <label htmlFor="event-category" className="sr-only">
              {t("categoryLabel")}
            </label>
            <select
              id="event-category"
              value={category}
              onChange={(event) => {
                const next = event.target.value;
                if (isCategoryFilter(next)) setCategory(next);
              }}
              className="h-11 w-full rounded-full border border-black/10 bg-white px-4 text-sm tracking-normal text-[#1E1B24] outline-none focus-visible:border-[#AA4465] focus-visible:ring-2 focus-visible:ring-[#AA4465]/30"
            >
              <option value="all">{t("categories.all")}</option>
              {eventCategories.map((item) => (
                <option key={item} value={item}>
                  {t(`categories.${item}`)}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex h-11 items-center justify-center rounded-full border border-[#5B1D48]/20 bg-white px-4 text-sm font-semibold tracking-normal whitespace-nowrap text-[#5B1D48] transition-colors duration-300 hover:border-[#AA4465] hover:bg-[#F6C89F]/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#AA4465]"
          >
            {t("reset")}
          </button>
        </div>
      </div>

      <p className="text-sm leading-relaxed tracking-normal text-[#4B4652]" aria-live="polite">
        {t("resultCount", { count: visible.length })}
      </p>

      <div role="tabpanel" id="event-results" aria-labelledby={`events-tab-${tab}`}>
        {page.length > 0 ? (
          <>
            <ul
              key={`${tab}|${category}`}
              className="grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-8 lg:grid-cols-3 lg:gap-10 min-[1440px]:grid-cols-4 min-[1440px]:gap-8"
            >
              {page.map((event, index) => (
                <motion.li
                  key={event.id}
                  className="h-full"
                  initial={reduce ? false : { opacity: 1, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: reduce ? 0 : 0.35,
                    delay: reduce ? 0 : (index % pageSize) * 0.04,
                    ease,
                  }}
                >
                  <EventCard
                    title={event.title}
                    image={event.image}
                    when={event.when}
                    location={event.location}
                    closes={event.closes}
                    badge={badges("free")}
                    meta={event.meta}
                    detailsHref={`/events/${event.slug}`}
                    registerHref={`/events/${event.slug}#register`}
                    detailsLabel={home("details")}
                    registerLabel={home("register")}
                    canRegister={event.canRegister}
                    registration={
                      event.canRegister
                        ? {
                            slug: event.slug,
                            title: event.title,
                            when: event.when,
                            location: event.location,
                            seatsRemaining: event.seatsRemaining,
                          }
                        : undefined
                    }
                    borderless
                  />
                </motion.li>
              ))}
            </ul>
            {shown < visible.length ? (
              <div className="mt-10 flex justify-center md:mt-12">
                <button
                  type="button"
                  onClick={() =>
                    setPageState({ key: filterKey, count: shown + pageSize })
                  }
                  className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#5B1D48] px-8 text-sm font-semibold tracking-normal text-white transition-colors duration-300 hover:bg-[#AA4465] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#AA4465]"
                >
                  {t("loadMore")}
                </button>
              </div>
            ) : null}
          </>
        ) : (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduce ? 0 : 0.35 }}
            className="rounded-3xl bg-white px-6 py-14 text-center ring-1 ring-black/5 md:py-16"
          >
            <p className="text-base leading-relaxed tracking-normal text-[#1E1B24]">
              {filtersActive ? t("empty") : t("emptyTab")}
            </p>
            {filtersActive ? (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-[#5B1D48] px-6 text-sm font-semibold tracking-normal text-white transition-colors duration-300 hover:bg-[#AA4465] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#AA4465]"
              >
                {t("reset")}
              </button>
            ) : null}
          </motion.div>
        )}
      </div>
    </div>
  );
}
