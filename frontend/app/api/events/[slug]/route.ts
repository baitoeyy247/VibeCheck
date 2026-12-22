import { connection } from "next/server";
import { eventDetailPayload } from "@/lib/eventDetail";
import type { Locale } from "@/i18n/routing";
import { getEvents } from "@/services/api";

const noStore = { "Cache-Control": "no-store, max-age=0" };

function localeOf(value: string | null): Locale {
  return value === "en" ? "en" : "th";
}

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  await connection();
  const { slug } = await context.params;
  const locale = localeOf(new URL(request.url).searchParams.get("locale"));
  let events;
  try {
    events = await getEvents();
  } catch {
    return Response.json({ error: "unavailable" }, { status: 503, headers: noStore });
  }
  const payload = eventDetailPayload(events, slug, locale, Date.now());
  if (!payload?.event) {
    return Response.json({ error: "not_found" }, { status: 404, headers: noStore });
  }

  return Response.json(payload, { headers: noStore });
}
