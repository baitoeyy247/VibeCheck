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

export const registrationPhonePattern = /^(?:\+66|0)\d{8,9}$/;
const phonePattern = registrationPhonePattern;

export function registrationSchema(copy: RegistrationCopy) {
  return z.object({
    full_name: z.string().trim().min(1, copy.required).max(120, copy.maxLength(120)),
    email: z.string().trim().min(1, copy.required).email(copy.email).max(120, copy.maxLength(120)),
    phone: z
      .string()
      .trim()
      .min(1, copy.required)
      .refine((value) => phonePattern.test(normalizePhone(value)), copy.phone),
    company: z.string().trim().max(120, copy.maxLength(120)).optional(),
    consent: z.boolean().refine((value) => value, copy.required),
  });
}

export type RegistrationValues = z.infer<ReturnType<typeof registrationSchema>>;

export function normalizePhone(value: string) {
  return value.replace(/[\s-]/g, "");
}
