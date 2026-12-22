"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/Logo";
import { Link, usePathname } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { useLenis } from "lenis/react";

const ease = [0.22, 1, 0.36, 1] as const;

const registerClass =
  "inline-flex items-center justify-center rounded-full bg-[#F3817A] px-6 py-2.5 text-sm font-semibold tracking-normal whitespace-nowrap text-white transition-[background-color,transform] duration-300 hover:bg-[#F7A099] motion-safe:hover:scale-[1.03] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

const contactActiveClass =
  "inline-flex items-center justify-center rounded-full bg-[#F6C89F] px-6 py-2.5 text-sm font-semibold tracking-normal whitespace-nowrap text-[#3B102E] transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export function Header({
  brand,
  logoSrc,
  navHome,
  navEvents,
  ctaLabel,
}: {
  brand: string;
  logoSrc?: string;
  navHome?: string;
  navEvents?: string;
  ctaLabel?: string;
}) {
  const t = useTranslations("nav");
  const localeSwitcher = useTranslations("localeSwitcher");
  const locale = useLocale();
  const pathname = usePathname();
  const reduce = useReducedMotion() === true;
  const lenis = useLenis();
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const homeLabel = navHome?.trim() || t("home");
  const eventsLabel = navEvents?.trim() || t("event");
  const contactLabel = ctaLabel?.trim() || t("register");

  const homeActive = pathname === "/";
  const eventActive = pathname === "/events" || pathname.startsWith("/events/");
  const contactActive = pathname === "/contact";

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    lenis?.stop();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      lenis?.start();
      window.removeEventListener("keydown", onKey);
    };
  }, [open, lenis]);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = () => {
      if (media.matches) setOpen(false);
    };
    media.addEventListener("change", closeOnDesktop);
    return () => media.removeEventListener("change", closeOnDesktop);
  }, []);

  const close = () => {
    setOpen(false);
    menuButtonRef.current?.focus();
  };

  return (
    <header className="sticky inset-x-0 top-0 z-50 w-full rounded-none bg-plum text-white">
      <div className="mx-auto flex h-14 w-full max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 md:h-16 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:justify-normal lg:px-8 min-[1440px]:px-12">
        <div className="relative z-10 flex min-w-0 items-center justify-self-start">
          <Logo name={brand} src={logoSrc} priority />
        </div>

        <nav aria-label={t("primary")} className="hidden items-center justify-center gap-1 justify-self-center lg:flex">
          <NavLink href="/" active={homeActive}>
            {homeLabel}
          </NavLink>
          <NavLink href="/events" active={eventActive}>
            {eventsLabel}
          </NavLink>
        </nav>

        <div className="hidden items-center justify-end gap-3 justify-self-end lg:flex">
          <LocaleSwitch pathname={pathname} locale={locale} label={localeSwitcher("label")} />
          <Link
            href="/contact"
            aria-current={contactActive ? "page" : undefined}
            className={contactActive ? contactActiveClass : registerClass}
          >
            {contactLabel}
          </Link>
        </div>

        <button
          ref={menuButtonRef}
          type="button"
          className="ms-auto inline-flex size-11 shrink-0 items-center justify-center rounded-full text-white hover:bg-white/10 lg:hidden"
          aria-expanded={open}
          aria-controls="site-menu"
          aria-haspopup="dialog"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
          <span className="sr-only">{open ? t("close") : t("open")}</span>
        </button>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.button
            key="backdrop"
            type="button"
            aria-label={t("close")}
            className="fixed inset-0 z-40 bg-[#1E1B24]/50 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.2 }}
            onClick={close}
          />
        ) : null}
        {open ? (
          <motion.div
            key="drawer"
            id="site-menu"
            role="dialog"
            aria-modal="true"
            aria-label={t("primary")}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-plum text-white shadow-2xl sm:w-[min(100vw-3rem,24rem)] lg:hidden"
            initial={{ x: "100%", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "100%", opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.32, ease }}
          >
            <div className="flex h-16 items-center justify-between px-4">
              <p className="text-sm font-semibold">{t("primary")}</p>
              <button
                type="button"
                className="inline-flex size-11 items-center justify-center rounded-full hover:bg-white/10"
                onClick={close}
                autoFocus
              >
                <X className="size-6" />
                <span className="sr-only">{t("close")}</span>
              </button>
            </div>
            <motion.nav
              aria-label={t("primary")}
              className="flex flex-col gap-1 px-4"
              initial={reduce ? false : "hidden"}
              animate="show"
              variants={{
                hidden: {},
                show: {
                  transition: { staggerChildren: reduce ? 0 : 0.06, delayChildren: 0.05 },
                },
              }}
            >
              <DrawerLink href="/" active={homeActive} onNavigate={close}>
                {homeLabel}
              </DrawerLink>
              <DrawerLink href="/events" active={eventActive} onNavigate={close}>
                {eventsLabel}
              </DrawerLink>
            </motion.nav>
            <div className="mt-6 px-4">
              <LocaleSwitch pathname={pathname} locale={locale} label={localeSwitcher("label")} />
            </div>
            <div className="mt-auto p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <Link
                href="/contact"
                onClick={close}
                aria-current={contactActive ? "page" : undefined}
                className={`${contactActive ? contactActiveClass : registerClass} w-full`}
              >
                {contactLabel}
              </Link>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}

function NavLink({
  href,
  active,
  children,
}: {
  href: "/" | "/events";
  active: boolean;
  children: string;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`inline-flex items-center rounded-full px-5 py-2 text-sm whitespace-nowrap transition-colors ${
        active
          ? "bg-[#F6C89F] font-semibold text-[#3B102E]"
          : "font-medium text-white/85 hover:text-white"
      }`}
    >
      {children}
    </Link>
  );
}

function DrawerLink({
  href,
  active,
  onNavigate,
  children,
}: {
  href: "/" | "/events";
  active: boolean;
  onNavigate: () => void;
  children: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, x: 16 },
        show: { opacity: 1, x: 0, transition: { duration: 0.28, ease } },
      }}
    >
      <Link
        href={href}
        aria-current={active ? "page" : undefined}
        onClick={onNavigate}
        className={`flex min-h-12 items-center rounded-full px-5 py-2 text-lg ${
          active
            ? "bg-[#F6C89F] font-semibold text-[#3B102E]"
            : "font-medium text-white/85 hover:text-white"
        }`}
      >
        {children}
      </Link>
    </motion.div>
  );
}

function LocaleSwitch({
  pathname,
  locale,
  label,
}: {
  pathname: string;
  locale: string;
  label: string;
}) {
  const names = useTranslations("localeSwitcher");

  return (
    <div
      className="inline-flex items-center rounded-full border border-white/15 bg-[#3B102E]/80 p-1"
      role="group"
      aria-label={label}
    >
      {routing.locales.map((code) => {
        const active = locale === code;
        return (
          <Link
            key={code}
            href={pathname}
            locale={code as Locale}
            hrefLang={code}
            aria-current={active ? "true" : undefined}
            aria-label={names(code)}
            className={`inline-flex items-center justify-center rounded-full px-3 py-1 text-sm ${
              active
                ? "bg-[#F6C89F] font-bold text-[#3B102E]"
                : "font-medium text-white/70 hover:text-white"
            }`}
          >
            {code.toUpperCase()}
          </Link>
        );
      })}
    </div>
  );
}
