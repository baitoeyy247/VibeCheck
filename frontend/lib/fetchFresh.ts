import { headers } from "next/headers";
import { connection } from "next/server";

export async function fetchFreshJson<T>(
  path: string,
): Promise<{ ok: true; data: T } | { ok: false; status: number }> {
  await connection();
  const headerList = await headers();
  const host = headerList.get("x-forwarded-host") ?? headerList.get("host");
  const proto = headerList.get("x-forwarded-proto") ?? "http";
  if (!host) return { ok: false, status: 500 };

  const response = await fetch(`${proto}://${host}${path}`, {
    cache: "no-store",
    headers: { Accept: "application/json" },
  });
  if (!response.ok) return { ok: false, status: response.status };
  return { ok: true, data: (await response.json()) as T };
}
