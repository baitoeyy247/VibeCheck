"use client";

import { Check, ChevronDown } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { eventCategories, type EventCategory } from "@/types/event";

export type CategoryFilter = EventCategory | "all";

const ease = [0.22, 1, 0.36, 1] as const;

export function CategoryDropdown({
  value,
  onChange,
  categories = [],
}: {
  value: CategoryFilter;
  onChange: (value: CategoryFilter) => void;
  categories?: { slug: string; name: string }[];
}) {
  const t = useTranslations("eventsPage");
  const reduce = useReducedMotion() === true;
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const typeQuery = useRef("");
  const typeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const options = useMemo(() => {
    const source =
      categories.length > 0
        ? categories
        : eventCategories.map((slug) => ({ slug, name: slug }));

    return [
      { value: "all" as const, label: t("categories.all") },
      ...source.map((item) => ({
        value: item.slug,
        label: (eventCategories as readonly string[]).includes(item.slug)
          ? t(`categories.${item.slug as (typeof eventCategories)[number]}`)
          : item.name,
      })),
    ];
  }, [categories, t]);

  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );
  const current = options[selectedIndex] ?? options[0];
  const activeOption = options[activeIndex] ?? current;
  const activeId = `event-category-option-${activeOption?.value ?? "all"}`;

  function openMenu() {
    setActiveIndex(selectedIndex);
    setOpen(true);
  }

  function closeMenu() {
    setOpen(false);
    typeQuery.current = "";
  }

  function choose(next: CategoryFilter) {
    onChange(next);
    closeMenu();
    buttonRef.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    return () => {
      if (typeTimer.current) clearTimeout(typeTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    listRef.current?.focus({ preventScroll: true });

    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
        typeQuery.current = "";
      }
    }

    function onEscape(event: globalThis.KeyboardEvent) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setOpen(false);
      typeQuery.current = "";
      buttonRef.current?.focus({ preventScroll: true });
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onEscape);
    };
  }, [open]);

  function moveActive(nextIndex: number) {
    const count = options.length;
    const index = (nextIndex + count) % count;
    setActiveIndex(index);
    const option = options[index];
    if (!option) return;
    document
      .getElementById(`event-category-option-${option.value}`)
      ?.scrollIntoView({ block: "nearest" });
  }

  function onTriggerKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.nativeEvent.isComposing) return;
    if (
      event.key === "ArrowDown" ||
      event.key === "ArrowUp" ||
      event.key === "Enter" ||
      event.key === " "
    ) {
      event.preventDefault();
      if (!open) openMenu();
    }
  }

  function onListKeyDown(event: KeyboardEvent<HTMLUListElement>) {
    if (event.nativeEvent.isComposing) return;

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        moveActive(activeIndex + 1);
        break;
      case "ArrowUp":
        event.preventDefault();
        moveActive(activeIndex - 1);
        break;
      case "Home":
        event.preventDefault();
        moveActive(0);
        break;
      case "End":
        event.preventDefault();
        moveActive(options.length - 1);
        break;
      case "Enter":
      case " ": {
        event.preventDefault();
        if (activeOption) choose(activeOption.value);
        break;
      }
      case "Tab":
        closeMenu();
        break;
      default:
        if (
          event.key.length === 1 &&
          !event.metaKey &&
          !event.ctrlKey &&
          !event.altKey
        ) {
          typeQuery.current = `${typeQuery.current}${event.key}`.toLocaleLowerCase();
          const match = options.findIndex((option) =>
            option.label.toLocaleLowerCase().startsWith(typeQuery.current),
          );
          if (match >= 0) moveActive(match);
          if (typeTimer.current) clearTimeout(typeTimer.current);
          typeTimer.current = setTimeout(() => {
            typeQuery.current = "";
          }, 500);
        }
    }
  }

  return (
    <div
      ref={rootRef}
      className="relative z-30 w-full"
      onBlur={(event) => {
        const next = event.relatedTarget as Node | null;
        if (next && event.currentTarget.contains(next)) return;
        if (next) {
          closeMenu();
          return;
        }
        window.setTimeout(() => {
          if (!rootRef.current?.contains(document.activeElement)) closeMenu();
        }, 0);
      }}
    >
      <span id="event-category-label" className="sr-only">
        {t("categoryLabel")}
      </span>
      <button
        ref={buttonRef}
        id="event-category"
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls="event-category-listbox"
        aria-labelledby="event-category-label event-category-value"
        onClick={() => (open ? closeMenu() : openMenu())}
        onKeyDown={onTriggerKeyDown}
        className={`flex h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-full border bg-white px-4 text-sm leading-relaxed tracking-normal text-[#1E1B24] outline-none transition-[border-color,box-shadow] duration-300 motion-reduce:transition-none focus-visible:border-[#AA4465] focus-visible:ring-2 focus-visible:ring-[#AA4465]/30 ${
          open
            ? "border-[#AA4465] ring-2 ring-[#AA4465]/30"
            : "border-black/10 hover:border-[#AA4465]"
        }`}
      >
        <span id="event-category-value" className="min-w-0 truncate text-left">
          {current?.label}
        </span>
        <ChevronDown
          className={`size-4 shrink-0 text-[#AA4465] transition-transform duration-200 motion-reduce:transition-none ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden
        />
      </button>

      <AnimatePresence>
        {open ? (
          <motion.ul
            ref={listRef}
            key="event-category-listbox"
            id="event-category-listbox"
            role="listbox"
            tabIndex={-1}
            aria-labelledby="event-category-label"
            aria-activedescendant={activeId}
            onKeyDown={onListKeyDown}
            initial={reduce ? false : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: reduce ? 0 : 0.16, ease }}
            className="absolute top-full right-0 left-0 z-30 mt-2 max-h-72 overflow-y-auto overscroll-contain rounded-2xl border border-black/10 bg-white p-1.5 shadow-[0_10px_28px_-14px_rgba(91,29,72,0.35)] outline-none"
          >
            {options.map((option, index) => {
              const selected = option.value === value;
              const highlighted = index === activeIndex;
              return (
                <li key={option.value} role="none">
                  <button
                    type="button"
                    id={`event-category-option-${option.value}`}
                    role="option"
                    aria-selected={selected}
                    tabIndex={-1}
                    onMouseEnter={() => setActiveIndex(index)}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => choose(option.value)}
                    className={`flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3 text-left text-sm leading-relaxed tracking-normal transition-colors duration-200 motion-reduce:transition-none ${
                      selected
                        ? "bg-[#F6C89F] font-semibold text-[#3B102E]"
                        : highlighted
                          ? "bg-[#F6C89F]/50 text-[#5B1D48]"
                          : "text-[#1E1B24]"
                    }`}
                  >
                    <span className="min-w-0">{option.label}</span>
                    {selected ? (
                      <Check className="size-4 shrink-0 text-[#5B1D48]" aria-hidden />
                    ) : (
                      <span className="size-4 shrink-0" aria-hidden />
                    )}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
