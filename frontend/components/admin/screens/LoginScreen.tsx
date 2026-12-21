"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AdminButton, AdminCard, AdminField, AdminInput, StatusMessage } from "@/components/admin/AdminUi";
import { adminJson, firstError } from "@/lib/adminApi";
import { getAdminToken, setAdminSession, type AdminUser } from "@/lib/adminAuth";

export function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (getAdminToken()) router.replace("/admin/pages");
  }, [router]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("กรุณากรอกอีเมลและรหัสผ่าน");
      return;
    }
    setBusy(true);
    try {
      const payload = await adminJson<{ token: string; user: AdminUser }>("/admin/login", {
        method: "POST",
        body: JSON.stringify({ email: email.trim(), password }),
      });
      setAdminSession(payload.token, payload.user);
      router.replace("/admin/pages");
    } catch (err) {
      setError(firstError(err, "เข้าสู่ระบบไม่สำเร็จ"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-svh items-center justify-center px-4 py-10">
      <AdminCard className="w-full max-w-md">
        <p className="text-sm font-semibold tracking-normal text-[#9D3F5B]">VibeCheck CMS</p>
        <h1 className="mt-2 text-2xl font-bold tracking-normal text-[#5B1D48]">เข้าสู่ระบบผู้ดูแล</h1>
        <form className="mt-6 space-y-4" onSubmit={onSubmit}>
          <AdminField label="อีเมล" required>
            <AdminInput type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" />
          </AdminField>
          <AdminField label="รหัสผ่าน" required>
            <AdminInput
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </AdminField>
          <StatusMessage error={error} />
          <AdminButton type="submit" className="w-full" disabled={busy}>
            {busy ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
          </AdminButton>
        </form>
      </AdminCard>
    </main>
  );
}
