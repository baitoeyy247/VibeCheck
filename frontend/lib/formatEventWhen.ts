type EventWhenOptions = {
  dateStyle?: "medium";
  timeStyle?: "short";
};

export function formatRegistrationClose(
  format: (date: Date, options: EventWhenOptions) => string,
  closeAt: string,
) {
  const close = new Date(closeAt);
  return {
    date: format(close, { dateStyle: "medium" }),
    time: format(close, { timeStyle: "short" }),
  };
}

export function formatEventWhen(
  format: (date: Date, options: EventWhenOptions) => string,
  start: string,
  end: string,
) {
  const startDate = new Date(start);
  const endDate = new Date(end);
  const day = format(startDate, { dateStyle: "medium" });
  const startTime = format(startDate, { timeStyle: "short" });
  const endTime = format(endDate, { timeStyle: "short" });
  return `${day} · ${startTime}–${endTime}`;
}
