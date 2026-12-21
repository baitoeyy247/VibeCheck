import { backendApiBase } from "@/lib/backendApi";
import { clearAdminSession, getAdminToken } from "@/lib/adminAuth";

export class AdminApiError extends Error {
  status: number;
  code?: string;
  errors?: Record<string, string[]>;

  constructor(message: string, status: number, code?: string, errors?: Record<string, string[]>) {
    super(message);
    this.status = status;
    this.code = code;
    this.errors = errors;
  }
}

type JsonBody = Record<string, unknown> | null;

async function parseBody(response: Response): Promise<JsonBody> {
  if (response.status === 204) return null;
  return (await response.json().catch(() => null)) as JsonBody;
}

function messageFrom(body: JsonBody, fallback: string) {
  if (body && typeof body.message === "string" && body.message.trim()) return body.message;
  return fallback;
}

export async function adminFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  const token = getAdminToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${backendApiBase()}${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });

  if (response.status === 401) {
    clearAdminSession();
    if (typeof window !== "undefined" && !window.location.pathname.startsWith("/admin/login")) {
      window.dispatchEvent(new Event("vc-admin-unauthorized"));
    }
  }

  return response;
}

export async function adminJson<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await adminFetch(path, { ...init, headers });
  const body = await parseBody(response);

  if (!response.ok) {
    throw new AdminApiError(
      messageFrom(body, "ทำรายการไม่สำเร็จ"),
      response.status,
      typeof body?.code === "string" ? body.code : undefined,
      body?.errors && typeof body.errors === "object" ? (body.errors as Record<string, string[]>) : undefined,
    );
  }

  return body as T;
}

export function firstError(error: unknown, fallback = "ทำรายการไม่สำเร็จ") {
  if (error instanceof AdminApiError) {
    const first = error.errors ? Object.values(error.errors)[0]?.[0] : undefined;
    return first || error.message || fallback;
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}
