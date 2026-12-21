import Link from "next/link";
import { fontEn, fontThai } from "@/lib/fonts";
import en from "@/messages/en.json";
import th from "@/messages/th.json";
import "./globals.css";

export default function GlobalNotFound() {
  return (
    <html
      lang="th"
      className={`${fontEn.variable} ${fontThai.variable} antialiased`}
    >
      <body className="flex min-h-svh flex-col bg-background font-sans text-foreground">
        <main className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">{th.errors.notFound}</h1>
          <p className="text-muted-foreground">{en.errors.notFound}</p>
          <div className="mt-2 flex items-center gap-4 text-sm font-medium">
            <Link href="/th" className="text-primary underline-offset-4 hover:underline">
              {th.localeSwitcher.home}
            </Link>
            <Link href="/en" className="text-primary underline-offset-4 hover:underline">
              {en.localeSwitcher.home}
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
