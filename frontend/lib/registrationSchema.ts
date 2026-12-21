import { z } from "zod";

export const registrationErrorCodes = [
  "duplicate_email",
  "quota_full",
  "registration_closed",
  "event_past",
  "consent_required",
  "invalid",
] as const;

export type RegistrationErrorCode = (typeof registrationErrorCodes)[number];

export type RegistrationCopy = {
  required: string;
  email: string;
  phone: string;
  maxLength: (max: number) => string;
};

export const registrationPhonePattern = /^0\d{8,9}$/;

export function normalizePhone(value: string) {
  let digits = value.trim().replace(/\D/g, "");
  if (digits.startsWith("66")) {
    const local = `0${digits.slice(2).replace(/^0/, "")}`;
    if (registrationPhonePattern.test(local)) digits = local;
  }
  return digits;
}

export function phoneInputValue(value: string) {
  return normalizePhone(value).slice(0, 10);
}

export function phoneFieldSchema(copy: { required: string; incomplete: string; invalid: string }) {
  return z
    .string()
    .trim()
    .superRefine((value, ctx) => {
      const digits = normalizePhone(value);
      if (digits.length === 0) {
        ctx.addIssue({ code: "custom", message: value.length === 0 ? copy.required : copy.invalid });
        return;
      }
      if (digits.length < 9) {
        ctx.addIssue({ code: "custom", message: copy.incomplete });
        return;
      }
      if (!registrationPhonePattern.test(digits)) {
        ctx.addIssue({ code: "custom", message: copy.invalid });
      }
    })
    .transform((value) => normalizePhone(value));
}

export function registrationSchema(copy: RegistrationCopy) {
  return z.object({
    full_name: z.string().trim().min(1, copy.required).max(120, copy.maxLength(120)),
    email: z.string().trim().min(1, copy.required).email(copy.email).max(120, copy.maxLength(120)),
    phone: phoneFieldSchema({ required: copy.required, incomplete: copy.phone, invalid: copy.phone }),
    company: z.string().trim().max(120, copy.maxLength(120)).optional(),
    consent: z.boolean().refine((value) => value, copy.required),
  });
}

export type RegistrationValues = z.infer<ReturnType<typeof registrationSchema>>;
