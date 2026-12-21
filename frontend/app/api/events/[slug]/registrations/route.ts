import { connection } from "next/server";
import { completeRegistration } from "@/lib/completeRegistration";
import { emailAlreadyRegistered } from "@/lib/registrationStore";

const noStore = { "Cache-Control": "no-store, max-age=0" };

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  await connection();
  const { slug } = await context.params;
  const email = new URL(request.url).searchParams.get("email") ?? "";
  if (!email.trim()) {
    return Response.json({ error: "invalid" }, { status: 422, headers: noStore });
  }

  return Response.json(
    { registered: emailAlreadyRegistered(slug, email) },
    { headers: noStore },
  );
}

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  await connection();
  const { slug } = await context.params;
  let body: unknown = null;
  try {
    body = await request.json();
  } catch {
    body = null;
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
