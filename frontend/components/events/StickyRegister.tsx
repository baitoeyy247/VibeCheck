"use client";

import { useEffect, useState } from "react";
import { RegisterButton } from "@/components/registration/RegisterModal";
import type { RegisterEventOption } from "@/lib/registerEvent";

export function StickyRegister({
  label,
  event,
}: {
  label: string;
  event: RegisterEventOption;
}) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const target = document.getElementById("register");
    if (!target) return;

    const observer = new IntersectionObserver(
      ([entry]) => setHidden(entry?.isIntersecting === true),
      { threshold: 0.25 },
    );
    observer.observe(target);

    const onRegistered = () => setHidden(true);
    window.addEventListener("vc-registered", onRegistered);

    return () => {
      observer.disconnect();
      window.removeEventListener("vc-registered", onRegistered);
    };
  }, []);

  if (hidden) return null;

  return (
    <RegisterButton
      event={event}
      className="fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 inline-flex min-h-12 items-center justify-center rounded-full bg-[#AA4465] px-6 text-sm font-semibold leading-relaxed tracking-normal text-white shadow-lg transition-colors duration-300 hover:bg-[#5B1D48] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#AA4465] md:hidden"
    >
      {label}
    </RegisterButton>
  );
}
