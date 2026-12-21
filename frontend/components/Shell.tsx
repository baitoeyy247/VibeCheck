import type { ReactNode } from "react";

const shellClass =
  "mx-auto w-full max-w-[1440px] px-4 md:px-6 lg:px-8 min-[1440px]:px-12";

export function Shell({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return <div className={`${shellClass} ${className}`}>{children}</div>;
}
