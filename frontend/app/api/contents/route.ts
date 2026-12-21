import { connection } from "next/server";
import { mockSiteContents } from "@/data/mockSiteContents";
import { pickLocalized } from "@/lib/localized";
import type { Locale } from "@/i18n/routing";

const noStore = { "Cache-Control": "no-store, max-age=0" };

function localeOf(value: string | null): Locale {
  return value === "en" ? "en" : "th";
}

export async function GET(request: Request) {
  await connection();
  const url = new URL(request.url);
  const page = url.searchParams.get("page")?.trim() ?? "";
  if (!page) {
    return Response.json({ error: "invalid" }, { status: 400, headers: noStore });
  }

  const locale = localeOf(url.searchParams.get("locale"));
  const items = mockSiteContents
    .filter((item) => item.page === page)
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((item) => ({
      key: item.key,
      type: item.type,
      value: pickLocalized(item, "value", locale),
    }));

  return Response.json({ page, locale, items }, { headers: noStore });
}
