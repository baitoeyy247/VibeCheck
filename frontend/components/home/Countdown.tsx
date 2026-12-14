"use client";

import { useEffect, useState } from "react";

type CountdownLabels = {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  started: string;
};

const units = ["days", "hours", "minutes", "seconds"] as const;

function split(ms: number) {
  const total = Math.floor(ms / 1000);
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

export function Countdown({
  startsAt,
  labels,
}: {
  startsAt: string;
  labels: CountdownLabels;
}) {
  const [remaining, setRemaining] = useState<number | null>(null);

  useEffect(() => {
    const target = new Date(startsAt).getTime();
    const update = () => setRemaining(Math.max(0, target - Date.now()));
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, [startsAt]);

  if (remaining === 0) {
    return (
      <p className="rounded-2xl border border-white/15 bg-[#1E1B24]/60 px-4 py-5 text-center text-lg font-semibold text-peach backdrop-blur-sm">
        {labels.started}
      </p>
    );
  }

  const parts = remaining === null ? null : split(remaining);

  return (
    <div className="grid grid-cols-4 gap-2" role="timer">
      {units.map((unit) => (
        <div
          key={unit}
          className="min-w-0 rounded-2xl border border-white/15 bg-[#1E1B24]/60 px-1 py-3 text-center backdrop-blur-sm md:py-4"
        >
          <div className="text-2xl font-semibold text-peach tabular-nums md:text-3xl lg:text-4xl">
            {parts ? String(parts[unit]).padStart(2, "0") : "--"}
          </div>
          <div className="mt-1 text-[10px] leading-tight whitespace-nowrap text-white/80 sm:text-[11px] md:text-xs">
            {labels[unit]}
          </div>
        </div>
      ))}
    </div>
  );
}
