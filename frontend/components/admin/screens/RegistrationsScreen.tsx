"use client";

import { FormEvent, useEffect, useState } from "react";
import { AdminButton, AdminCard, AdminInput, ConfirmDialog, StatusMessage } from "@/components/admin/AdminUi";
import { adminFetch, adminJson, firstError } from "@/lib/adminApi";
import { formatAdminDate } from "@/lib/adminContent";
import type { AdminEvent, AdminEventList } from "@/lib/adminEvents";

type RegistrationRow = {
  id: number;
  code: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  company: string | null;
  seats: number;
  created_at: string;
};

type RegistrationList = {
  data: RegistrationRow[];
  meta: { total: number };
};

export function RegistrationsScreen() {
  const [events, setEvents] = useState<AdminEvent[]>([]);
  const [eventId, setEventId] = useState("");
  const [query, setQuery] = useState("");
  const [rows, setRows] = useState<RegistrationRow[]>([]);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState("");
  const [pending, setPending] = useState<RegistrationRow | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    adminJson<AdminEventList>("/admin/events?per_page=100")
      .then((payload) => {
        setEvents(payload.data);
        if (payload.data[0]) setEventId(String(payload.data[0].id));
      })
      .catch((err) => setError(firstError(err, "โหลดรายการงานไม่สำเร็จ")));
  }, []);

  async function load(nextEventId = eventId, nextQuery = query) {
    if (!nextEventId) return;
    const params = new URLSearchParams({ per_page: "100" });
    if (nextQuery.trim()) params.set("q", nextQuery.trim());
    const payload = await adminJson<RegistrationList>(`/admin/events/${nextEventId}/registrations?${params}`);
    setRows(payload.data);
    setTotal(payload.meta.total);
  }

  useEffect(() => {
    if (!eventId) return;
    const params = new URLSearchParams({ per_page: "100" });
    adminJson<RegistrationList>(`/admin/events/${eventId}/registrations?${params}`)
      .then((payload) => {
        setRows(payload.data);
        setTotal(payload.meta.total);
      })
      .catch((err) => setError(firstError(err, "โหลดรายชื่อไม่สำเร็จ")));
  }, [eventId]);

  async function onSearch(event: FormEvent) {
    event.preventDefault();
    setError("");
    try {
      await load(eventId, query);
    } catch (err) {
      setError(firstError(err, "ค้นหาไม่สำเร็จ"));
    }
  }

  async function exportCsv() {
    if (!eventId) return;
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    const response = await adminFetch(`/admin/events/${eventId}/registrations/export?${params}`);
    if (!response.ok) {
      setError("ส่งออก CSV ไม่สำเร็จ");
      return;
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const selected = events.find((event) => String(event.id) === eventId);
    link.href = url;
    link.download = `registrations-${selected?.slug ?? eventId}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function remove() {
    if (!pending || !eventId) return;
    setBusy(true);
    try {
      await adminJson(`/admin/events/${eventId}/registrations/${pending.id}`, { method: "DELETE" });
      setPending(null);
      const payload = await adminJson<AdminEventList>("/admin/events?per_page=100");
      setEvents(payload.data);
      await load();
    } catch (err) {
      setError(firstError(err, "ลบรายการไม่สำเร็จ"));
    } finally {
      setBusy(false);
    }
  }

  const selected = events.find((event) => String(event.id) === eventId);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-normal text-[#5B1D48]">ผู้ลงทะเบียน</h1>
      <StatusMessage error={error} />
      <AdminCard className="grid gap-3 md:grid-cols-[1fr_1fr_auto_auto] md:items-end">
        <label className="block text-sm font-semibold tracking-normal text-[#5B1D48]">
          เลือกงาน
          <select
            className="mt-1.5 min-h-11 w-full rounded-xl border border-black/10 bg-white px-3.5 text-base"
            value={eventId}
            onChange={(e) => setEventId(e.target.value)}
          >
            {events.map((event) => (
              <option key={event.id} value={event.id}>
                {event.title_th}
              </option>
            ))}
          </select>
        </label>
        <form onSubmit={onSearch}>
          <label className="block text-sm font-semibold tracking-normal text-[#5B1D48]">
            ค้นหาชื่อหรืออีเมล
            <AdminInput className="mt-1.5" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
        </form>
        <AdminButton type="button" tone="secondary" onClick={() => load().catch((err) => setError(firstError(err)))}>
          ค้นหา
        </AdminButton>
        <AdminButton type="button" onClick={exportCsv}>
          Export CSV
        </AdminButton>
      </AdminCard>

      <p className="text-sm tracking-normal text-[#5E5668]">
        {selected ? `${selected.title_th}: ` : ""}
        พบ {total} รายการ
        {selected ? ` · ลงทะเบียนแล้ว ${selected.registered_count} ที่นั่ง จากโควตา ${selected.capacity}` : ""}
      </p>

      <AdminCard className="overflow-x-auto p-0 md:p-0">
        <table className="min-w-[760px] w-full text-left text-sm tracking-normal">
          <thead className="bg-[#FDECEB] text-[#5B1D48]">
            <tr>
              <th className="px-4 py-3 font-semibold">รหัส</th>
              <th className="px-4 py-3 font-semibold">ชื่อ</th>
              <th className="px-4 py-3 font-semibold">อีเมล</th>
              <th className="px-4 py-3 font-semibold">โทร</th>
              <th className="px-4 py-3 font-semibold">ที่นั่ง</th>
              <th className="px-4 py-3 font-semibold">เวลา</th>
              <th className="px-4 py-3 font-semibold">จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-[#F0E2E4]">
                <td className="px-4 py-3 font-semibold">{row.code}</td>
                <td className="px-4 py-3">
                  {row.first_name} {row.last_name}
                </td>
                <td className="px-4 py-3">{row.email}</td>
                <td className="px-4 py-3">{row.phone}</td>
                <td className="px-4 py-3">{row.seats}</td>
                <td className="px-4 py-3">{formatAdminDate(row.created_at)}</td>
                <td className="px-4 py-3">
                  <button type="button" className="font-semibold text-[#B42318] hover:underline" onClick={() => setPending(row)}>
                    ลบ
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </AdminCard>

      <ConfirmDialog
        open={pending !== null}
        title="ยืนยันการลบรายชื่อ"
        body={`ต้องการลบรายการของ ${pending?.first_name ?? ""} ${pending?.last_name ?? ""} หรือไม่`}
        busy={busy}
        onCancel={() => setPending(null)}
        onConfirm={remove}
      />
    </div>
  );
}
