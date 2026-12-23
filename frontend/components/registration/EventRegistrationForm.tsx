"use client";

import { Check } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import { backendApiBase } from "@/lib/backendApi";
import { phoneFieldSchema, phoneInputValue, type RegistrationErrorCode } from "@/lib/registrationSchema";
import { fillRegistrationCopy, type RegistrationCopy } from "@/lib/registrationCopy";

type SuccessState = {
  name: string;
  title: string;
  seats: number;
  code: string;
  duplicateEmail: boolean;
};

const fieldClass =
  "mt-1 h-11 w-full rounded-xl border border-black/10 bg-white px-3.5 py-2 text-base leading-relaxed tracking-normal text-[#1E1B24] outline-none transition-colors focus:border-[#AA4465] focus:ring-2 focus:ring-[#AA4465]/25";

const labelClass = "block text-sm font-semibold leading-relaxed tracking-normal text-[#5B1D48]";

const errorClass = "mt-1 text-sm font-medium leading-relaxed tracking-normal text-[#AA4465]";

const arrivalPhrase = "แล้วนำมาแสดงตอนถึงสถานที่";

export function DuplicateEmailWarning({ message, className = "" }: { message: string; className?: string }) {
  return (
    <p
      role="status"
      className={`mt-3 text-sm font-medium leading-relaxed tracking-normal text-[#9A5B2F] ${className}`.trim()}
    >
      {message}
    </p>
  );
}

function FormIntro({ text }: { text: string }) {
  const index = text.indexOf(arrivalPhrase);
  if (index < 0) return text;
  return (
    <>
      {text.slice(0, index)}
      <span className="whitespace-nowrap">{arrivalPhrase}</span>
      {text.slice(index + arrivalPhrase.length)}
    </>
  );
}

export function EventRegistrationForm({
  id,
  idPrefix = "register",
  framed = false,
  slug,
  eventTitle,
  seatsRemaining,
  heading,
  intro,
  copy,
  onClose,
  onPhaseChange,
  onDuplicateWarningChange,
  locked = false,
}: {
  id?: string;
  idPrefix?: string;
  framed?: boolean;
  slug: string;
  eventTitle: string;
  seatsRemaining: number;
  heading?: string;
  intro?: string;
  copy?: Partial<RegistrationCopy>;
  onClose?: () => void;
  onPhaseChange?: (phase: "form" | "success") => void;
  onDuplicateWarningChange?: (visible: boolean) => void;
  locked?: boolean;
}) {
  const t = useTranslations("registerModal");
  const copyText = (key: keyof RegistrationCopy, fallback: string) => copy?.[key]?.trim() || fallback;
  const validation = useTranslations("validation");
  const errors = useTranslations("registrationErrors");
  const genericErrors = useTranslations("errors");
  const requiredMessage = copyText("required", t("required"));
  const consentRequiredMessage = copyText("consentRequired", errors("consent_required"));
  const maxLengthMessage = (max: number) =>
    fillRegistrationCopy(copyText("maxLength", validation("maxLength", { max })), { max });
  const serverErrorText = (code: RegistrationErrorCode) => {
    const cmsKey: Partial<Record<RegistrationErrorCode, keyof RegistrationCopy>> = {
      quota_full: "quotaFull",
      registration_closed: "registrationClosed",
      event_past: "eventPast",
      consent_required: "consentRequired",
      invalid: "invalid",
    };
    const key = cmsKey[code];
    return key ? copyText(key, errors(code)) : errors(code);
  };
  const locale = useLocale();
  const router = useRouter();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [consent, setConsent] = useState(false);
  const [seats, setSeats] = useState(1);
  const [remaining, setRemaining] = useState(() => Math.max(0, Math.floor(seatsRemaining)));
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const [duplicateWarning, setDuplicateWarning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<SuccessState | null>(null);
  const submittingRef = useRef(false);
  const lookupSeq = useRef(0);
  const seatLocked = locked || remaining < 1;

  useEffect(() => {
    onPhaseChange?.(success ? "success" : "form");
  }, [onPhaseChange, success]);

  useEffect(() => {
    onDuplicateWarningChange?.(duplicateWarning);
  }, [duplicateWarning, onDuplicateWarningChange]);

  useEffect(() => {
    setRemaining(Math.max(0, Math.floor(seatsRemaining)));
  }, [seatsRemaining]);

  useEffect(() => {
    setSeats((current) => {
      if (!Number.isInteger(current) || remaining < 1) return current;
      return Math.min(current, remaining);
    });
  }, [remaining]);

  async function lookupDuplicate(value: string) {
    const trimmed = value.trim().toLowerCase();
    const seq = ++lookupSeq.current;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setDuplicateWarning(false);
      return false;
    }

    try {
      const response = await fetch(
        `${backendApiBase()}/events/${encodeURIComponent(slug)}/registrations?email=${encodeURIComponent(trimmed)}`,
        { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(8000) },
      );
      if (seq !== lookupSeq.current) return null;
      const payload = (await response.json().catch(() => null)) as { registered?: boolean } | null;
      const registered = response.ok && payload?.registered === true;
      setDuplicateWarning(registered);
      return registered;
    } catch {
      if (seq !== lookupSeq.current) return null;
      setDuplicateWarning(false);
      return false;
    }
  }

  async function refreshAvailability() {
    try {
      const response = await fetch(
        `${backendApiBase()}/events/${encodeURIComponent(slug)}?locale=${encodeURIComponent(locale)}`,
        { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(8000) },
      );
      const payload = (await response.json().catch(() => null)) as {
        event?: { seats_remaining?: number; can_register?: boolean };
      } | null;
      const next = Math.max(0, Math.floor(payload?.event?.seats_remaining ?? 0));
      const open = payload?.event?.can_register === true && next > 0;
      setRemaining(open ? next : 0);
    } catch {
      return;
    }
  }

  async function onSubmit(formEvent: React.FormEvent) {
    formEvent.preventDefault();
    if (submittingRef.current) return;
    submittingRef.current = true;

    try {
      if (seatLocked) {
        setServerError(serverErrorText("quota_full"));
        return;
      }

      const schema = z.object({
        first_name: z.string().trim().min(1, requiredMessage).max(80, maxLengthMessage(80)),
        last_name: z.string().trim().min(1, requiredMessage).max(80, maxLengthMessage(80)),
        email: z
          .string()
          .trim()
          .min(1, requiredMessage)
          .email(copyText("emailInvalid", t("emailInvalid")))
          .max(120, copyText("emailInvalid", t("emailInvalid"))),
        phone: phoneFieldSchema({
          required: requiredMessage,
          incomplete: copyText("phoneIncomplete", t("phoneIncomplete")),
          invalid: copyText("phoneInvalid", t("phoneInvalid")),
        }),
        company: z.string().trim().max(120, maxLengthMessage(120)),
        consent: z.boolean().refine((value) => value, consentRequiredMessage),
        seats: z
          .number({ error: copyText("seatsInvalid", t("seatsInvalid")) })
          .int(copyText("seatsInvalid", t("seatsInvalid")))
          .min(1, copyText("seatsInvalid", t("seatsInvalid")))
          .max(remaining, copyText("seatsInvalid", t("seatsInvalid"))),
      });
      const parsed = schema.safeParse({
        first_name: firstName,
        last_name: lastName,
        email,
        phone,
        company,
        consent,
        seats,
      });
      if (!parsed.success) {
        const next: Record<string, string> = {};
        for (const issue of parsed.error.issues) {
          const key = String(issue.path[0] ?? "");
          if (key && !next[key]) next[key] = issue.message;
        }
        setFieldErrors(next);
        return;
      }

      const fullName = `${parsed.data.first_name} ${parsed.data.last_name}`;
      if (fullName.length > 120) {
        setFieldErrors({ last_name: maxLengthMessage(120) });
        return;
      }

      setFieldErrors({});
      setServerError("");
      setSubmitting(true);
      const alreadyRegistered = await lookupDuplicate(parsed.data.email);
      if (alreadyRegistered === null) return;
      let response: Response;
      try {
        response = await fetch(`${backendApiBase()}/events/${encodeURIComponent(slug)}/registrations`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            first_name: parsed.data.first_name,
            last_name: parsed.data.last_name,
            email: parsed.data.email,
            phone: parsed.data.phone,
            company: parsed.data.company,
            locale,
            seats: parsed.data.seats,
          }),
          signal: AbortSignal.timeout(15000),
        });
      } catch {
        setServerError(genericErrors("generic"));
        return;
      }
      const payload = (await response.json().catch(() => null)) as {
        code?: string;
        registration?: { code?: string; seats?: number };
      } | null;
      const booked = payload?.registration?.seats;
      if (!response.ok || !payload?.registration?.code || typeof booked !== "number" || !Number.isInteger(booked) || booked < 1) {
        const code = payload?.code;
        const known: RegistrationErrorCode[] = [
          "duplicate_email",
          "quota_full",
          "registration_closed",
          "event_past",
          "consent_required",
          "invalid",
        ];
        setServerError(serverErrorText(known.includes(code as RegistrationErrorCode) ? (code as RegistrationErrorCode) : "invalid"));
        if (code === "quota_full" || code === "registration_closed") {
          await refreshAvailability();
          router.refresh();
        }
        return;
      }
      setSuccess({
        name: fullName,
        title: eventTitle,
        seats: booked,
        code: payload.registration.code,
        duplicateEmail: alreadyRegistered,
      });
      window.dispatchEvent(new Event("vc-registered"));
      router.refresh();
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  const successView = success ? (
    <div className="text-center">
      <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#16A34A] text-white">
        <Check className="size-7" strokeWidth={2.5} aria-hidden />
      </span>
      <p className="mt-5 text-sm font-semibold leading-relaxed tracking-normal text-[#4B4652]">{copyText("codeLabel", t("codeLabel"))}</p>
      <p className="mt-1 text-[clamp(1.75rem,5vw,2.75rem)] font-extrabold leading-relaxed tracking-normal text-[#5B1D48]">
        {success.code}
      </p>
      <p className="mx-auto mt-3 max-w-md text-base leading-relaxed tracking-normal text-[#1E1B24]">
        {success.duplicateEmail
          ? copyText("additionalCodeHint", t("additionalCodeHint"))
          : copyText("successBody", t("codeHint"))}
      </p>
      <dl className="mt-5 space-y-3 text-left text-sm leading-relaxed tracking-normal text-[#1E1B24]">
        <div>
          <dt className="font-semibold text-[#5B1D48]">{copyText("nameSummary", t("nameSummary"))}</dt>
          <dd>{success.name}</dd>
        </div>
        <div>
          <dt className="font-semibold text-[#5B1D48]">{copyText("eventSummary", t("eventSummary"))}</dt>
          <dd>{success.title}</dd>
        </div>
        <div>
          <dt className="font-semibold text-[#5B1D48]">{copyText("seatsSummary", t("seatsSummary"))}</dt>
          <dd>
            {copy?.seatOption?.trim()
              ? fillRegistrationCopy(copy.seatOption, { count: success.seats })
              : t("seatOption", { count: success.seats })}
          </dd>
        </div>
      </dl>
      {onClose ? (
        <button
          type="button"
          className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-[#9D3F5B] px-6 text-sm font-semibold leading-relaxed tracking-normal text-white transition-colors duration-300 hover:bg-[#81344B]"
          onClick={onClose}
        >
          {copyText("closeWindow", t("closeWindow"))}
        </button>
      ) : null}
    </div>
  ) : null;

  const form = (
    <form className="space-y-3" onSubmit={onSubmit} noValidate>
      <div className="space-y-3">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      <div>
        <label className={labelClass} htmlFor={`${idPrefix}-first-name`}>
          {copyText("firstName", t("firstName"))} <span aria-hidden>*</span>
        </label>
        <input
          id={`${idPrefix}-first-name`}
          className={fieldClass}
          autoComplete="given-name"
          placeholder={copyText("firstNamePlaceholder", t("firstNamePlaceholder"))}
          value={firstName}
          onChange={(change) => setFirstName(change.target.value)}
        />
        {fieldErrors.first_name ? <p className={errorClass}>{fieldErrors.first_name}</p> : null}
      </div>
      <div>
        <label className={labelClass} htmlFor={`${idPrefix}-last-name`}>
          {copyText("lastName", t("lastName"))} <span aria-hidden>*</span>
        </label>
        <input
          id={`${idPrefix}-last-name`}
          className={fieldClass}
          autoComplete="family-name"
          placeholder={copyText("lastNamePlaceholder", t("lastNamePlaceholder"))}
          value={lastName}
          onChange={(change) => setLastName(change.target.value)}
        />
        {fieldErrors.last_name ? <p className={errorClass}>{fieldErrors.last_name}</p> : null}
      </div>
      </div>
      <div className="grid grid-cols-1 items-start gap-3 md:grid-cols-2">
      <div>
        <label className={labelClass} htmlFor={`${idPrefix}-email`}>
          {copyText("email", t("email"))} <span aria-hidden>*</span>
        </label>
        <input
          id={`${idPrefix}-email`}
          type="email"
          className={fieldClass}
          autoComplete="email"
          placeholder={copyText("emailPlaceholder", t("emailPlaceholder"))}
          value={email}
          onChange={(change) => {
            lookupSeq.current += 1;
            setEmail(change.target.value);
            setDuplicateWarning(false);
          }}
          onBlur={(blurEvent) => {
            void lookupDuplicate(blurEvent.target.value);
          }}
        />
        {fieldErrors.email ? <p className={errorClass}>{fieldErrors.email}</p> : null}
      </div>
      <div>
        <label className={labelClass} htmlFor={`${idPrefix}-phone`}>
          {copyText("phone", t("phone"))} <span aria-hidden>*</span>
        </label>
        <input
          id={`${idPrefix}-phone`}
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          maxLength={10}
          className={fieldClass}
          placeholder={copyText("phonePlaceholder", t("phonePlaceholder"))}
          value={phone}
          aria-invalid={fieldErrors.phone ? true : undefined}
          onPaste={(paste) => {
            paste.preventDefault();
            const text = paste.clipboardData.getData("text");
            const start = paste.currentTarget.selectionStart ?? phone.length;
            const end = paste.currentTarget.selectionEnd ?? phone.length;
            setPhone(phoneInputValue(phone.slice(0, start) + text + phone.slice(end)));
          }}
          onChange={(change) => setPhone(phoneInputValue(change.target.value))}
        />
        {fieldErrors.phone ? <p className={errorClass}>{fieldErrors.phone}</p> : null}
      </div>
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      <div>
        <label className={labelClass} htmlFor={`${idPrefix}-company`}>
          {copyText("company", t("company"))}
        </label>
        <input
          id={`${idPrefix}-company`}
          className={fieldClass}
          autoComplete="organization"
          placeholder={copyText("companyPlaceholder", t("companyPlaceholder"))}
          value={company}
          onChange={(change) => setCompany(change.target.value)}
        />
        {fieldErrors.company ? <p className={errorClass}>{fieldErrors.company}</p> : null}
      </div>
      <div>
        <label className={labelClass} htmlFor={`${idPrefix}-seats`}>
          {copyText("seats", t("seats"))} <span aria-hidden>*</span>
        </label>
        <div className="mt-1 flex h-11 items-center overflow-hidden rounded-xl border border-black/10 bg-white focus-within:border-[#AA4465] focus-within:ring-2 focus-within:ring-[#AA4465]/25">
          <button
            type="button"
            className="h-full w-11 shrink-0 text-lg leading-none text-[#5B1D48] disabled:opacity-40"
            aria-label={copyText("seatsDecrease", t("seatsDecrease"))}
            disabled={submitting || seatLocked || !Number.isInteger(seats) || seats <= 1}
            onClick={() => setSeats((current) => Math.max(1, current - 1))}
          >
            −
          </button>
          <input
            id={`${idPrefix}-seats`}
            type="number"
            inputMode="numeric"
            min={1}
            max={Math.max(remaining, 1)}
            step={1}
            value={Number.isInteger(seats) ? seats : ""}
            aria-invalid={fieldErrors.seats ? true : undefined}
            className="h-full w-full border-0 bg-transparent text-center text-base leading-relaxed tracking-normal text-[#1E1B24] outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            onChange={(change) => {
              const raw = change.target.value;
              if (raw === "") {
                setSeats(Number.NaN);
                return;
              }
              const next = Number(raw);
              if (Number.isInteger(next)) setSeats(next);
            }}
          />
          <button
            type="button"
            className="h-full w-11 shrink-0 text-lg leading-none text-[#5B1D48] disabled:opacity-40"
            aria-label={copyText("seatsIncrease", t("seatsIncrease"))}
            disabled={submitting || seatLocked || remaining < 1 || (Number.isInteger(seats) && seats >= remaining)}
            onClick={() =>
              setSeats((current) => {
                const base = Number.isInteger(current) ? current : 0;
                return Math.min(remaining, base + 1);
              })
            }
          >
            +
          </button>
        </div>
        {fieldErrors.seats ? <p className={errorClass}>{fieldErrors.seats}</p> : null}
      </div>
      </div>
      </div>
      <label className="flex items-start gap-3 text-sm font-medium leading-relaxed tracking-normal text-[#1E1B24]">
        <input
          id={`${idPrefix}-consent`}
          type="checkbox"
          className="mt-1 size-5 shrink-0 accent-[#AA4465]"
          checked={consent}
          aria-invalid={fieldErrors.consent ? true : undefined}
          onChange={(change) => setConsent(change.target.checked)}
        />
        <span>
          {copyText("consent", t("consent"))}
          {fieldErrors.consent ? (
            <span className="mt-1 block font-semibold leading-relaxed tracking-normal text-[#AA4465]">
              {fieldErrors.consent}
            </span>
          ) : null}
        </span>
      </label>
      {serverError ? (
        <p role="alert" className="text-sm font-semibold leading-relaxed tracking-normal text-[#AA4465]">
          {serverError}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={submitting || seatLocked}
        className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[#9D3F5B] px-6 text-sm font-semibold leading-relaxed tracking-normal text-white transition-colors duration-300 hover:bg-[#81344B] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? copyText("submitting", t("submitting")) : copyText("submit", t("submit"))}
      </button>
    </form>
  );

  if (!framed) {
    return successView ?? form;
  }

  return (
    <section id={id} className="mx-auto w-full scroll-mt-28 rounded-2xl bg-white p-6 shadow-sm md:w-[70%] md:p-8">
      <h2 className="text-center text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-relaxed tracking-normal text-[#5B1D48]">
        {success ? copyText("successTitle", t("successTitle")) : heading?.trim() || copyText("formTitle", t("title"))}
      </h2>
      {!success && duplicateWarning ? (
        <DuplicateEmailWarning message={copyText("duplicateWarning", t("duplicateWarning"))} className="text-center" />
      ) : null}
      {!success && (intro?.trim() || copy?.formIntro?.trim()) ? (
        <p className="mx-auto mt-3 max-w-2xl text-center text-base leading-relaxed tracking-normal text-[#1E1B24]">
          <FormIntro text={intro?.trim() || copyText("formIntro", "")} />
        </p>
      ) : null}
      <div className="mt-4">{successView ?? form}</div>
    </section>
  );
}
