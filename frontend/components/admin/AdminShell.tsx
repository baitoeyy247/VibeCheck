"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { AdminButton } from "@/components/admin/AdminUi";
import { adminFetch } from "@/lib/adminApi";
import { clearAdminSession, getAdminToken, getAdminUser } from "@/lib/adminAuth";

const NAV = [
  { href: "/admin/pages", label: "Pages" },
  { href: "/admin/chrome", label: "Header & Footer" },
  { href: "/admin/events", label: "Events" },
  { href: "/admin/categories", label: "หมวดหมู่" },
  { href: "/admin/registrations", label: "ผู้ลงทะเบียน" },
];

function subscribeAuth() {
  return () => {};
}

function clientReady() {
  return true;
}

function serverReady() {
  return false;
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const ready = useSyncExternalStore(subscribeAuth, clientReady, serverReady);
  const [open, setOpen] = useState(false);
  const user = getAdminUser();
  const token = getAdminToken();

  useEffect(() => {
    if (!token) router.replace("/admin/login");
    const onUnauthorized = () => router.replace("/admin/login");
    window.addEventListener("vc-admin-unauthorized", onUnauthorized);
    return () => window.removeEventListener("vc-admin-unauthorized", onUnauthorized);
  }, [router, token]);

  async function logout() {
    try {
      await adminFetch("/admin/logout", { method: "POST" });
    } catch {
      // Token is cleared locally even if the API is unreachable.
    }
    clearAdminSession();
    router.replace("/admin/login");
  }

  if (!ready || !token) {
    return (
      <>
        <div className="flex min-h-svh items-center justify-center text-sm text-[#5E5668]">กำลังตรวจสอบสิทธิ์...</div>
        <div hidden>{children}</div>
      </>
    );
  }

  return (
    <div className="min-h-svh bg-[#F8F4F2] text-[#1E1B24]">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#5B1D48] text-white">
        <div className="mx-auto flex min-h-14 max-w-[1440px] items-center justify-between gap-3 px-4 md:px-6">
          <div>
            <p className="text-xs tracking-normal text-[#F6C89F]">VibeCheck CMS</p>
            <p className="text-sm font-semibold tracking-normal">{user?.name ?? "ผู้ดูแลระบบ"}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="inline-flex min-h-11 items-center rounded-full border border-white/20 px-4 text-sm font-semibold lg:hidden"
              onClick={() => setOpen((value) => !value)}
            >
              เมนู
            </button>
            <AdminButton type="button" tone="secondary" onClick={logout}>
              ออกจากระบบ
            </AdminButton>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1440px] flex-col lg:flex-row">
        <aside
          className={`${open ? "block" : "hidden"} border-b border-[#E8C8CC] bg-white lg:block lg:min-h-[calc(100svh-3.5rem)] lg:w-64 lg:border-b-0 lg:border-r`}
        >
          <nav className="flex flex-col gap-1 p-3">
            {NAV.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`rounded-xl px-3 py-3 text-sm font-semibold tracking-normal ${
                    active ? "bg-[#FDECEB] text-[#5B1D48]" : "text-[#1E1B24] hover:bg-[#F8F4F2]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>
        <main className="min-w-0 flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
