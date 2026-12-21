import type { Locale } from "@/i18n/routing";
import { createRegistration } from "@/lib/registrationStore";
import { sendRegistrationEmail } from "@/lib/registrationEmail";

function localeOf(value: unknown): Locale {
  return value === "en" ? "en" : "th";
}

function formatWhen(start: string, end: string, locale: Locale) {
  const tag = locale === "en" ? "en-GB" : "th-TH";
  const timeZone = "Asia/Bangkok";
  const startDate = new Date(start);
  const endDate = new Date(end);
  const day = new Intl.DateTimeFormat(tag, { dateStyle: "medium", timeZone }).format(startDate);
  const startTime = new Intl.DateTimeFormat(tag, { timeStyle: "short", timeZone }).format(startDate);
  const endTime = new Intl.DateTimeFormat(tag, { timeStyle: "short", timeZone }).format(endDate);
  return `${day} · ${startTime}–${endTime}`;
}

export async function completeRegistration(slug: string, body: unknown) {
  const locale = localeOf(
    body && typeof body === "object" && !Array.isArray(body) ? (body as { locale?: unknown }).locale : null,
  );
  const result = createRegistration(slug, body, locale);
  if (!result.ok) return result;

  const email = await sendRegistrationEmail({
    to: result.mail.to,
    locale: result.mail.locale,
    code: result.mail.code,
    name: result.mail.name,
    eventTitle: result.mail.eventTitle,
    location: result.mail.location,
    when: formatWhen(result.mail.startAt, result.mail.endAt, result.mail.locale),
  });

  return {
    ok: true as const,
    status: 201 as const,
    registration: result.registration,
    email: {
      sent: email.sent,
      provider: email.provider,
      reason: email.reason,
    },
  };
}
