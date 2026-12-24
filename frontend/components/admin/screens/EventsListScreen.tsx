"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AdminCard, ConfirmDialog, StatusMessage } from "@/components/admin/AdminUi";
import { adminJson, firstError } from "@/lib/adminApi";
import { formatAdminDate } from "@/lib/adminContent";
import { eventWritePayload, statusLabel, type AdminEvent, type AdminEventList } from "@/lib/adminEvents";

export function EventsListScreen() {
  const router = useRouter();
  const [events, setEvents] = useState<AdminEvent[]>([]);
  const [error, setError] = useState("");
  const [pending, setPending] = useState<AdminEvent | null>(null);
  const [blocked, setBlocked] = useState<AdminEvent | null>(null);
  const [busy, setBusy] = useState(false);

  async function load() {
    const payload = await adminJson<AdminEventList>("/admin/events?per_page=100");
    setEvents(payload.data);
  }

  useEffect(() => {
    adminJson<AdminEventList>("/admin/events?per_page=100")
      .then((payload) => setEvents(payload.data))
      .catch((err) => setError(firstError(err, "โหลดรายการงานไม่สำเร็จ")));
  }, []);

  async function remove() {
    if (!pending) return;
    setBusy(true);
    setError("");
    try {
      await adminJson(`/admin/events/${pending.id}`, { method: "DELETE" });
      setPending(null);
      await load();
    } catch (err) {
      setError(firstError(err, "ลบงานไม่สำเร็จ"));
      setPending(null);
    } finally {
      setBusy(false);
    }
  }

  async function feature(event: AdminEvent) {
    setError("");
    try {
      await adminJson(`/admin/events/${event.id}`, {
        method: "PUT",
        body: JSON.stringify(eventWritePayload(event, { is_featured: true })),
      });
      await load();
    } catch (err) {
      setError(firstError(err, "ตั้งงานเด่นไม่สำเร็จ"));
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold tracking-normal text-[#5B1D48]">Events</h1>
        <Link
          href="/admin/events/new"
          className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#9D3F5B] px-4 text-sm font-semibold text-white"
        >
          เพิ่มงาน
        </Link>
      </div>
      <StatusMessage error={error} />
      <AdminCard className="overflow-x-auto p-0 md:p-0">
        <table className="min-w-[920px] w-full text-left text-sm tracking-normal">
          <thead className="bg-[#FDECEB] text-[#5B1D48]">
            <tr>
              <th className="px-4 py-3 font-semibold">ชื่องาน</th>
              <th className="px-4 py-3 font-semibold">หมวดหมู่</th>
              <th className="px-4 py-3 font-semibold">วันที่</th>
              <th className="px-4 py-3 font-semibold">สถานะ</th>
              <th className="px-4 py-3 font-semibold">ลงทะเบียนแล้ว/โควตา</th>
              <th className="px-4 py-3 font-semibold">จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {events.map((event) => (
              <tr key={event.id} className="border-t border-[#F0E2E4]">
                <td className="px-4 py-3">
                  <p className="font-semibold">{event.title_th}</p>
                  {event.is_featured ? <p className="text-xs text-[#9D3F5B]">งานเด่น</p> : null}
                </td>
                <td className="px-4 py-3">
                  {event.categories && event.categories.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {event.categories.map((category) => (
                        <span
                          key={category.id}
                          className="inline-flex rounded-full bg-[#FDECEB] px-2 py-0.5 text-xs font-semibold tracking-normal text-[#9D3F5B]"
                        >
                          {category.name}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-xs text-[#5E5668]">-</span>
                  )}
                </td>
                <td className="px-4 py-3">{formatAdminDate(event.start_at)}</td>
                <td className="px-4 py-3">{statusLabel(event.status, event.phase)}</td>
                <td className="px-4 py-3">
                  {event.registered_count}/{event.capacity}
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    <Link href={`/admin/events/${event.id}`} className="font-semibold text-[#9D3F5B] hover:underline">
                      แก้ไข
                    </Link>
                    {event.is_featured ? null : (
                      <button
                        type="button"
                        className="font-semibold text-[#5B1D48] hover:underline"
                        onClick={() => feature(event)}
                      >
                        ตั้งเป็นงานเด่น
                      </button>
                    )}
                    <button
                      type="button"
                      className="font-semibold text-[#B42318] hover:underline"
                      onClick={() => {
                        if (event.registered_count > 0) {
                          setBlocked(event);
                          return;
                        }
                        setPending(event);
                      }}
                    >
                      ลบ
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </AdminCard>
      <ConfirmDialog
        open={pending !== null}
        title="ยืนยันการลบงาน"
        body={`ต้องการลบงาน "${pending?.title_th ?? ""}" หรือไม่ การลบนี้ย้อนกลับไม่ได้`}
        busy={busy}
        onCancel={() => setPending(null)}
        onConfirm={remove}
      />
      <ConfirmDialog
        open={blocked !== null}
        title="ลบงานนี้ไม่ได้"
        body={`งาน "${blocked?.title_th ?? ""}" มีผู้ลงทะเบียนแล้ว ให้เปลี่ยนสถานะเป็นฉบับร่างแทน`}
        confirmLabel="ไปแก้ไขสถานะ"
        cancelLabel="ปิด"
        tone="primary"
        onCancel={() => setBlocked(null)}
        onConfirm={() => {
          if (blocked) router.push(`/admin/events/${blocked.id}`);
          setBlocked(null);
        }}
      />
    </div>
  );
}
