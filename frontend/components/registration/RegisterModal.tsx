"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useLenis } from "lenis/react";
import type { RegisterEventOption } from "@/lib/registerEvent";
import { DuplicateEmailWarning, EventRegistrationForm } from "@/components/registration/EventRegistrationForm";
import type { RegistrationCopy } from "@/lib/registrationCopy";

const ease = [0.22, 1, 0.36, 1] as const;

type RegisterModalContextValue = {
  openRegistration: (event: RegisterEventOption | null) => void;
};

const RegisterModalContext = createContext<RegisterModalContextValue | null>(null);
const RegisterEventsContext = createContext<(events: RegisterEventOption[]) => void>(() => {});

export function RegisterEventList({ events }: { events: RegisterEventOption[] }) {
  const setEvents = useContext(RegisterEventsContext);
  useEffect(() => {
    setEvents(events);
  }, [events, setEvents]);
  return null;
}

export function useRegisterModal() {
  const value = useContext(RegisterModalContext);
  if (!value) {
    throw new Error("useRegisterModal must be used within RegisterModalProvider");
  }
  return value;
}

export function RegisterButton({
  event,
  className,
  children,
}: {
  event: RegisterEventOption;
  className: string;
  children: ReactNode;
}) {
  const { openRegistration } = useRegisterModal();
  return (
    <button
      type="button"
      className={className}
      onClick={(click) => {
        click.stopPropagation();
        openRegistration(event);
      }}
    >
      {children}
    </button>
  );
}

const fieldClass =
  "mt-1 h-11 w-full rounded-xl border border-black/10 bg-white px-3.5 py-2 text-base leading-relaxed tracking-normal text-[#1E1B24] outline-none transition-colors focus:border-[#AA4465] focus:ring-2 focus:ring-[#AA4465]/25";

const labelClass = "block text-sm font-semibold leading-relaxed tracking-normal text-[#5B1D48]";

export function RegisterModalProvider({
  children,
  copy,
}: {
  children: ReactNode;
  copy?: Partial<RegistrationCopy>;
}) {
  const t = useTranslations("registerModal");
  const copyText = (key: keyof RegistrationCopy, fallback: string) => copy?.[key]?.trim() || fallback;
  const [events, setEvents] = useState<RegisterEventOption[]>([]);
  const reduce = useReducedMotion() === true;
  const lenis = useLenis();
  const titleId = useId();
  const returnFocus = useRef<HTMLElement | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [picker, setPicker] = useState(false);
  const [event, setEvent] = useState<RegisterEventOption | null>(null);
  const [phase, setPhase] = useState<"form" | "success">("form");
  const [duplicateWarning, setDuplicateWarning] = useState(false);

  function openRegistration(next: RegisterEventOption | null) {
    returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setPhase("form");
    setDuplicateWarning(false);
    setPicker(next === null);
    setEvent(next);
    setOpen(true);
  }

  function close() {
    setOpen(false);
    setDuplicateWarning(false);
    returnFocus.current?.focus();
  }

  useEffect(() => {
    if (!open) return;
    const lock = () => {
      document.body.style.overflow = "hidden";
      lenis?.stop();
    };
    lock();
    const frame = requestAnimationFrame(lock);
    const onKey = (keyEvent: KeyboardEvent) => {
      if (keyEvent.key === "Escape") {
        keyEvent.preventDefault();
        setOpen(false);
        returnFocus.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    dialogRef.current?.focus();
    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = "";
      lenis?.start();
      window.removeEventListener("keydown", onKey);
    };
  }, [open, lenis]);

  return (
    <RegisterEventsContext.Provider value={setEvents}>
    <RegisterModalContext.Provider value={{ openRegistration }}>
      {children}
      <AnimatePresence>
        {open ? (
          <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
            <motion.button
              type="button"
              aria-label={t("close")}
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduce ? 0 : 0.2 }}
              onClick={close}
            />
            <motion.div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              tabIndex={-1}
              className="relative z-10 max-h-[92dvh] min-h-0 w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 shadow-sm outline-none md:p-6"
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: 12 }}
              transition={{ duration: reduce ? 0 : 0.28, ease }}
            >
              <div className="flex items-start justify-between gap-4">
                <h2 id={titleId} className="text-2xl font-bold leading-relaxed tracking-normal text-[#5B1D48]">
                  {phase === "success"
                    ? copyText("successTitle", t("successTitle"))
                    : copyText("formTitle", t("title"))}
                </h2>
                <button
                  type="button"
                  className="inline-flex size-10 shrink-0 items-center justify-center rounded-full text-[#5B1D48] hover:bg-[#FDECEB]"
                  onClick={close}
                >
                  <X className="size-5" />
                  <span className="sr-only">{t("close")}</span>
                </button>
              </div>
              {phase !== "success" && duplicateWarning ? (
                <DuplicateEmailWarning message={copyText("duplicateWarning", t("duplicateWarning"))} />
              ) : null}

              <div className="mt-4 space-y-3">
                {picker && phase !== "success" ? (
                  <div>
                    <label className={labelClass} htmlFor="register-event">
                      {t("event")} <span aria-hidden>*</span>
                    </label>
                    {events.length > 0 ? (
                      <select
                        id="register-event"
                        className={fieldClass}
                        value={event?.slug ?? ""}
                        onChange={(change) => {
                          const next = events.find((item) => item.slug === change.target.value) ?? null;
                          setEvent(next);
                          setPhase("form");
                          setDuplicateWarning(false);
                        }}
                      >
                        <option value="">{t("chooseEvent")}</option>
                        {events.map((item) => (
                          <option key={item.slug} value={item.slug}>
                            {item.title}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <p className="mt-2 text-sm leading-relaxed tracking-normal text-[#1E1B24]">{t("noEvents")}</p>
                    )}
                  </div>
                ) : null}

                {event && phase !== "success" ? (
                  <div className="space-y-1 text-sm leading-relaxed tracking-normal text-[#1E1B24]">
                    <p className="text-base font-bold text-[#5B1D48]">{event.title}</p>
                    <p>{event.when}</p>
                    <p>{event.location}</p>
                  </div>
                ) : null}

                {event ? (
                  <EventRegistrationForm
                    key={event.slug}
                    idPrefix="modal-register"
                    slug={event.slug}
                    eventTitle={event.title}
                    seatsRemaining={event.seatsRemaining}
                    copy={copy}
                    onClose={close}
                    onPhaseChange={setPhase}
                    onDuplicateWarningChange={setDuplicateWarning}
                    locked={event.seatsRemaining < 1}
                  />
                ) : null}
              </div>
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>
    </RegisterModalContext.Provider>
    </RegisterEventsContext.Provider>
  );
}
