import nodemailer from "nodemailer";
import { Resend } from "resend";
import type { Locale } from "@/i18n/routing";

export type RegistrationEmailInput = {
  to: string;
  locale: Locale;
  code: string;
  name: string;
  eventTitle: string;
  when: string;
  location: string;
};

export type RegistrationEmailReason = "sent" | "missing_resend_api_key" | "missing_email_from" | "provider_error";

export type RegistrationEmailResult = {
  sent: boolean;
  provider: "resend" | "smtp" | "none";
  reason: RegistrationEmailReason;
};

const copy = {
  th: {
    subject: (eventTitle: string) => `ยืนยันการลงทะเบียนเข้างาน ${eventTitle} - VibeCheck`,
    name: "ชื่อผู้ลงทะเบียน",
    code: "รหัสการลงทะเบียน",
    event: "ชื่องาน",
    when: "วัน-เวลา",
    location: "สถานที่",
    hint: "เก็บรหัสนี้ไว้ แล้วแคปหน้าจอเพื่อแสดงตอนเข้างาน",
  },
  en: {
    subject: (eventTitle: string) => `Registration confirmed for ${eventTitle} - VibeCheck`,
    name: "Registrant",
    code: "Registration code",
    event: "Event",
    when: "Date and time",
    location: "Location",
    hint: "Keep this code and take a screenshot to show at the event.",
  },
} as const;

function textBody(input: RegistrationEmailInput) {
  const lines = copy[input.locale];
  return [
    `${lines.name}: ${input.name}`,
    `${lines.code}: ${input.code}`,
    `${lines.event}: ${input.eventTitle}`,
    `${lines.when}: ${input.when}`,
    `${lines.location}: ${input.location}`,
    "",
    lines.hint,
  ].join("\n");
}

function htmlBody(input: RegistrationEmailInput) {
  const lines = copy[input.locale];
  const escape = (value: string) =>
    value
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  const row = (label: string, value: string) =>
    `<p style="margin: 0 0 12px;"><span style="display: block; font-size: 13px; color: #4B4652;">${escape(label)}</span><span style="font-size: 16px;">${escape(value)}</span></p>`;
  return `<div style="font-family: sans-serif; color: #1E1B24; line-height: 1.6;">
${row(lines.name, input.name)}
<p style="margin: 0 0 12px;"><span style="display: block; font-size: 13px; color: #4B4652;">${escape(lines.code)}</span><span style="font-size: 28px; font-weight: 800; letter-spacing: 0.04em; color: #9D3F5B;">${escape(input.code)}</span></p>
${row(lines.event, input.eventTitle)}
${row(lines.when, input.when)}
${row(lines.location, input.location)}
<p style="margin: 16px 0 0;">${escape(lines.hint)}</p>
</div>`;
}

function details(input: RegistrationEmailInput) {
  const lines = copy[input.locale];
  return {
    to: input.to,
    subject: lines.subject(input.eventTitle),
    name: input.name,
    code: input.code,
    event: input.eventTitle,
    when: input.when,
    location: input.location,
  };
}

async function sendWithResend(input: RegistrationEmailInput, apiKey: string, from: string) {
  const resend = new Resend(apiKey);
  const lines = copy[input.locale];
  const { data, error } = await resend.emails.send({
    from,
    to: [input.to],
    subject: lines.subject(input.eventTitle),
    text: textBody(input),
    html: htmlBody(input),
  });
  if (error) {
    throw new Error(error.message);
  }
  return data?.id ?? "";
}

async function sendWithSmtp(input: RegistrationEmailInput, from: string) {
  const port = Number(process.env.SMTP_PORT || 587);
  const secure = process.env.SMTP_SECURE === "true" || port === 465;
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS ?? "";
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure,
    auth: user ? { user, pass } : undefined,
  });
  const lines = copy[input.locale];
  await transporter.sendMail({
    from,
    to: input.to,
    subject: lines.subject(input.eventTitle),
    text: textBody(input),
    html: htmlBody(input),
  });
}

export async function sendRegistrationEmail(input: RegistrationEmailInput): Promise<RegistrationEmailResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim() ?? "";
  const from = process.env.EMAIL_FROM?.trim() ?? "";
  const smtpHost = process.env.SMTP_HOST?.trim() ?? "";
  const prepared = details(input);

  if (!from) {
    const keyIsSet = Boolean(apiKey || smtpHost);
    console.warn(
      keyIsSet
        ? "[registration-email] NOT SENT. EMAIL_FROM is not set. Put the verified sender in frontend/.env.local, for example EMAIL_FROM=\"VibeCheck <noreply@yourdomain.com>\". Registration was saved, but no email was delivered."
        : "[registration-email] NOT SENT. RESEND_API_KEY and EMAIL_FROM are not set in frontend/.env.local. Registration was saved, but no email was delivered.",
      prepared,
    );
    return { sent: false, provider: "none", reason: keyIsSet ? "missing_email_from" : "missing_resend_api_key" };
  }

  if (!apiKey && !smtpHost) {
    console.warn(
      "[registration-email] NOT SENT. RESEND_API_KEY is not set in frontend/.env.local. Registration was saved, but no email was delivered. Restart the dev server after adding the key.",
      { ...prepared, from },
    );
    return { sent: false, provider: "none", reason: "missing_resend_api_key" };
  }

  try {
    if (apiKey) {
      const id = await sendWithResend(input, apiKey, from);
      console.info("[registration-email] SENT via Resend", { id, to: input.to, from, subject: prepared.subject });
      return { sent: true, provider: "resend", reason: "sent" };
    }
    await sendWithSmtp(input, from);
    console.info("[registration-email] SENT via SMTP", { to: input.to, from, subject: prepared.subject });
    return { sent: true, provider: "smtp", reason: "sent" };
  } catch (error) {
    console.error(
      "[registration-email] NOT SENT. The mail provider rejected the message. Registration was saved.",
      {
        ...prepared,
        from,
        provider: apiKey ? "resend" : "smtp",
        message: error instanceof Error ? error.message : "unknown",
      },
    );
    return { sent: false, provider: apiKey ? "resend" : "smtp", reason: "provider_error" };
  }
}
