"use client";

import { Check } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { z } from "zod";
import { normalizePhone, registrationPhonePattern, type RegistrationErrorCode } from "@/lib/registrationSchema";

type SuccessState = {
  name: string;
  title: string;
  seats: number;
  code: string;
};

const fieldClass =
  "mt-1 h-11 w-full rounded-xl border border-black/10 bg-white px-3.5 py-2 text-base leading-relaxed tracking-normal text-[#1E1B24] outline-none transition-colors focus:border-[#AA4465] focus:ring-2 focus:ring-[#AA4465]/25";

const labelClass = "block text-sm font-semibold leading-relaxed tracking-normal text-[#5B1D48]";

const errorClass = "mt-1 text-sm font-medium leading-relaxed tracking-normal text-[#AA4465]";

export function EventRegistrationForm({
  id,
  idPrefix = "register",
  framed = false,
  slug,
  eventTitle,
  heading,
  intro,
  onClose,
  onPhaseChange,
  locked = false,
}: {
  id?: string;
  idPrefix?: string;
  framed?: boolean;
  slug: string;
  eventTitle: string;
  heading?: string;
  intro?: string;
  onClose?: () => void;
  onPhaseChange?: (phase: "form" | "success") => void;
  locked?: boolean;
}) {
  const t = useTranslations("registerModal");
  const validation = useTranslations("validation");
  const errors = useTranslations("registrationErrors");
  const locale = useLocale();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [consent, setConsent] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<SuccessState | null>(null);

  useEffect(() => {
    onPhaseChange?.(success ? "success" : "form");
  }, [onPhaseChange, success]);

  async function onSubmit(formEvent: React.FormEvent) {
    formEvent.preventDefault();
    if (locked) {
      setServerError(errors("quota_full"));
      return;
    }

    const schema = z.object({
      full_name: z.string().trim().min(1, t("required")).max(120, t("required")),
      email: z.string().trim().min(1, t("required")).email(t("emailInvalid")).max(120, t("emailInvalid")),
      phone: z
        .string()
        .trim()
        .min(1, t("required"))
        .refine((value) => registrationPhonePattern.test(normalizePhone(value)), t("phoneInvalid")),
      company: z.string().trim().max(120, validation("maxLength", { max: 120 })),
      consent: z.boolean().refine((value) => value, t("required")),
    });
    const parsed = schema.safeParse({ full_name: name, email, phone, company, consent });
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "");
        if (key && !next[key]) next[key] = issue.message;
      }
      setFieldErrors(next);
      return;
    }

    setFieldErrors({});
    setServerError("");
    setSubmitting(true);
    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          slug,
          full_name: parsed.data.full_name,
          email: parsed.data.email,
          phone: parsed.data.phone,
          company: parsed.data.company,
          consent: parsed.data.consent,
          locale,
        }),
      });
      const payload = (await response.json().catch(() => null)) as {
        error?: string;
        registration?: { code?: string; seats?: number };
      } | null;
      if (!response.ok || !payload?.registration?.code) {
        const code = payload?.error;
        const known: RegistrationErrorCode[] = [
          "duplicate_email",
          "quota_full",
          "registration_closed",
          "event_past",
          "consent_required",
          "invalid",
        ];
        setServerError(errors(known.includes(code as RegistrationErrorCode) ? (code as RegistrationErrorCode) : "invalid"));
        return;
      }
      setSuccess({
        name: parsed.data.full_name,
        title: eventTitle,
        seats: payload.registration.seats ?? 1,
        code: payload.registration.code,
      });
      window.dispatchEvent(new Event("vc-registered"));
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  const successView = success ? (
    <div className="text-center">
      <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#16A34A] text-white">
        <Check className="size-7" strokeWidth={2.5} aria-hidden />
      </span>
      <p className="mt-5 text-sm font-semibold leading-relaxed tracking-normal text-[#4B4652]">{t("codeLabel")}</p>
      <p className="mt-1 text-[clamp(1.75rem,5vw,2.75rem)] font-extrabold leading-relaxed tracking-normal text-[#5B1D48]">
        {success.code}
      </p>
      <p className="mx-auto mt-3 max-w-md text-base leading-relaxed tracking-normal text-[#1E1B24]">{t("codeHint")}</p>
      <dl className="mt-5 space-y-3 text-left text-sm leading-relaxed tracking-normal text-[#1E1B24]">
        <div>
          <dt className="font-semibold text-[#5B1D48]">{t("nameSummary")}</dt>
          <dd>{success.name}</dd>
        </div>
        <div>
          <dt className="font-semibold text-[#5B1D48]">{t("eventSummary")}</dt>
          <dd>{success.title}</dd>
        </div>
        <div>
          <dt className="font-semibold text-[#5B1D48]">{t("seatsSummary")}</dt>
          <dd>{t("seatOption", { count: success.seats })}</dd>
        </div>
      </dl>
      {onClose ? (
        <button
          type="button"
          className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-[#9D3F5B] px-6 text-sm font-semibold leading-relaxed tracking-normal text-white transition-colors duration-300 hover:bg-[#81344B]"
          onClick={onClose}
        >
          {t("closeWindow")}
        </button>
      ) : null}
    </div>
  ) : null;

  const form = (
    <form className="space-y-3" onSubmit={onSubmit} noValidate>
      <div>
        <label className={labelClass} htmlFor={`${idPrefix}-name`}>
          {t("name")} <span aria-hidden>*</span>
        </label>
        <input
          id={`${idPrefix}-name`}
          className={fieldClass}
          autoComplete="name"
          value={name}
          onChange={(change) => setName(change.target.value)}
        />
        {fieldErrors.full_name ? <p className={errorClass}>{fieldErrors.full_name}</p> : null}
      </div>
      <div>
        <label className={labelClass} htmlFor={`${idPrefix}-email`}>
          {t("email")} <span aria-hidden>*</span>
        </label>
        <input
          id={`${idPrefix}-email`}
          type="email"
          className={fieldClass}
          autoComplete="email"
          value={email}
          onChange={(change) => setEmail(change.target.value)}
        />
        {fieldErrors.email ? <p className={errorClass}>{fieldErrors.email}</p> : null}
      </div>
      <div>
        <label className={labelClass} htmlFor={`${idPrefix}-phone`}>
          {t("phone")} <span aria-hidden>*</span>
        </label>
        <input
          id={`${idPrefix}-phone`}
          type="tel"
          className={fieldClass}
          autoComplete="tel"
          value={phone}
          onChange={(change) => setPhone(change.target.value)}
        />
        {fieldErrors.phone ? <p className={errorClass}>{fieldErrors.phone}</p> : null}
      </div>
      <div>
        <label className={labelClass} htmlFor={`${idPrefix}-company`}>
          {t("company")}
        </label>
        <input
          id={`${idPrefix}-company`}
          className={fieldClass}
          autoComplete="organization"
          value={company}
          onChange={(change) => setCompany(change.target.value)}
        />
        {fieldErrors.company ? <p className={errorClass}>{fieldErrors.company}</p> : null}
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
          {t("consent")}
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
        disabled={submitting || locked}
        className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[#9D3F5B] px-6 text-sm font-semibold leading-relaxed tracking-normal text-white transition-colors duration-300 hover:bg-[#81344B] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? t("submitting") : t("submit")}
      </button>
    </form>
  );

  if (!framed) {
    return successView ?? form;
  }

  return (
    <section id={id} className="scroll-mt-28 rounded-2xl bg-white p-6 shadow-sm md:p-8">
      <h2 className="text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-relaxed tracking-normal text-[#5B1D48]">
        {success ? t("successTitle") : heading}
      </h2>
      {!success && intro ? (
        <p className="mt-3 max-w-2xl text-base leading-relaxed tracking-normal text-[#1E1B24]">{intro}</p>
      ) : null}
      <div className="mt-4">{successView ?? form}</div>
    </section>
  );
}
