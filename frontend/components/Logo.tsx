"use client";

import Image from "next/image";
import Link from "next/link";
import { useLocale } from "next-intl";

export function Logo({
  name,
  src,
  priority = false,
  large = false,
}: {
  name: string;
  src?: string;
  priority?: boolean;
  large?: boolean;
}) {
  const locale = useLocale();
  const label = name.trim() || "VibeCheck";
  const imageSrc = src?.trim() || "/images/vibecheck-logo.png";

  return (
    <Link
      href={`/${locale}`}
      className="relative z-10 inline-flex min-h-11 shrink-0 items-center"
    >
      <Image
        src={imageSrc}
        alt={label}
        width={296}
        height={112}
        priority={priority}
        className={
          large
            ? "h-14 w-auto object-contain md:h-16 lg:h-[4.5rem] min-[1440px]:h-20"
            : "h-9 w-auto object-contain md:h-10 lg:h-11 min-[1440px]:h-12"
        }
      />
    </Link>
  );
}
