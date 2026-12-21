import type { Metadata } from "next";
import { fontEn, fontThai } from "@/lib/fonts";
import "../globals.css";

export const metadata: Metadata = {
  title: "VibeCheck CMS",
  robots: { index: false, follow: false },
};

export const instant = false;

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th" className={`${fontEn.variable} ${fontThai.variable} antialiased`}>
      <body className="min-h-svh bg-[#F8F4F2] font-thai text-[#1E1B24]">{children}</body>
    </html>
  );
}
