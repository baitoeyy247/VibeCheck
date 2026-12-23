"use client";

import { useEffect, useState } from "react";

export function StickyRegister({
  label,
  className,
}: {
  label: string;
  className: string;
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
    <a
      href="#register"
      className={`fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 shadow-lg md:hidden ${className}`}
    >
      {label}
    </a>
  );
}
