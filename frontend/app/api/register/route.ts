import { connection } from "next/server";
import { completeRegistration } from "@/lib/completeRegistration";

const noStore = { "Cache-Control": "no-store, max-age=0" };

export async function POST(request: Request) {
  await connection();
  let body: unknown = null;
  try {
    body = await request.json();
  } catch {
    body = null;
  }

  const slug =
    body && typeof body === "object" && !Array.isArray(body) && typeof (body as { slug?: unknown }).slug === "string"
      ? (body as { slug: string }).slug
      : "";
  if (!slug) {
    return Response.json({ error: "invalid" }, { status: 422, headers: noStore });
  }

  const result = await completeRegistration(slug, body);
  if (!result.ok) {
    return Response.json({ error: result.error }, { status: result.status, headers: noStore });
  }

  return Response.json(
    { registration: result.registration, email: result.email },
    { status: result.status, headers: noStore },
  );
}
