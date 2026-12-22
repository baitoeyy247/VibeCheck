import { connection } from "next/server";
import { getPublicContents, isContentPage } from "@/lib/siteContent";
import type { Locale } from "@/i18n/routing";

const noStore = { "Cache-Control": "no-store, max-age=0" };

function localeOf(value: string | null): Locale {
  return value === "en" ? "en" : "th";
}

export async function GET(request: Request) {
  await connection();
  const url = new URL(request.url);
  const page = url.searchParams.get("page")?.trim() ?? "";
  if (!page || !isContentPage(page)) {
    return Response.json({ error: "invalid" }, { status: 400, headers: noStore });
  }

  const locale = localeOf(url.searchParams.get("locale"));
  try {
    const payload = await getPublicContents(page, locale);
    const items = Object.entries(payload.contents).map(([key, value]) => ({ key, value }));

    return Response.json({ page: payload.page, locale: payload.locale, items }, { headers: noStore });
  } catch {
    return Response.json({ error: "unavailable" }, { status: 503, headers: noStore });
  }
}
