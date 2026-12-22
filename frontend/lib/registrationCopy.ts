import type { Locale } from "@/i18n/routing";
import { siteContentValue } from "@/lib/localized";
import type { SiteContent } from "@/types/siteContent";

export type RegistrationCopy = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  consent: string;
  seats: string;
  seatsDecrease: string;
  seatsIncrease: string;
  firstNamePlaceholder: string;
  lastNamePlaceholder: string;
  emailPlaceholder: string;
  phonePlaceholder: string;
  companyPlaceholder: string;
  submit: string;
  submitting: string;
  successTitle: string;
  successBody: string;
  additionalCodeHint: string;
  codeLabel: string;
  nameSummary: string;
  eventSummary: string;
  seatsSummary: string;
  seatOption: string;
  closeWindow: string;
  formTitle: string;
  formIntro: string;
  required: string;
  emailInvalid: string;
  phoneIncomplete: string;
  phoneInvalid: string;
  seatsInvalid: string;
  maxLength: string;
  duplicateWarning: string;
  quotaFull: string;
  registrationClosed: string;
  eventPast: string;
  consentRequired: string;
  invalid: string;
};

export function registrationCopyFromContents(
  contents: SiteContent[],
  locale: Locale,
): RegistrationCopy {
  const text = (key: string) => siteContentValue(contents, "event_detail", key, locale);

  return {
    firstName: text("first_name_label"),
    lastName: text("last_name_label"),
    email: text("email_label"),
    phone: text("phone_label"),
    company: text("company_label"),
    consent: text("consent_label"),
    seats: text("seats_label"),
    seatsDecrease: text("seats_decrease_label"),
    seatsIncrease: text("seats_increase_label"),
    firstNamePlaceholder: text("first_name_placeholder"),
    lastNamePlaceholder: text("last_name_placeholder"),
    emailPlaceholder: text("email_placeholder"),
    phonePlaceholder: text("phone_placeholder"),
    companyPlaceholder: text("company_placeholder"),
    submit: text("submit_label"),
    submitting: text("submitting_label"),
    successTitle: text("success_title"),
    successBody: text("success_body"),
    additionalCodeHint: text("additional_code_hint"),
    codeLabel: text("code_label"),
    nameSummary: text("name_summary_label"),
    eventSummary: text("event_summary_label"),
    seatsSummary: text("seats_summary_label"),
    seatOption: text("seat_option_label"),
    closeWindow: text("close_window_label"),
    formTitle: text("form_title"),
    formIntro: text("form_intro"),
    required: text("required_message"),
    emailInvalid: text("email_invalid_message"),
    phoneIncomplete: text("phone_incomplete_message"),
    phoneInvalid: text("phone_invalid_message"),
    seatsInvalid: text("seats_invalid_message"),
    maxLength: text("max_length_message"),
    duplicateWarning: text("duplicate_warning"),
    quotaFull: text("quota_full_message"),
    registrationClosed: text("registration_closed_message"),
    eventPast: text("event_past_message"),
    consentRequired: text("consent_required_message"),
    invalid: text("invalid_message"),
  };
}

export function fillRegistrationCopy(
  template: string,
  vars: Record<string, string | number>,
): string {
  return Object.entries(vars).reduce(
    (text, [key, value]) => text.replaceAll(`{${key}}`, String(value)),
    template,
  );
}
