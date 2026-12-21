"use client";

import { useState } from "react";
import { ImageField } from "@/components/admin/ImageField";
import {
  AdminButton,
  AdminCard,
  AdminField,
  AdminInput,
  AdminTextarea,
  LocaleTabs,
  StatusMessage,
} from "@/components/admin/AdminUi";
import { adminJson, firstError } from "@/lib/adminApi";
import {
  emptyEventForm,
  eventToForm,
  fromDateTimeLocal,
  type AdminEvent,
  type EventFormState,
} from "@/lib/adminEvents";

export function EventForm({
  event,
  onSaved,
}: {
  event?: AdminEvent;
  onSaved: (event: AdminEvent) => void;
}) {
  const [locale, setLocale] = useState<"th" | "en">("th");
  const [form, setForm] = useState<EventFormState>(event ? eventToForm(event) : emptyEventForm());
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function set<K extends keyof EventFormState>(key: K, value: EventFormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function save() {
    setError("");
    setSuccess("");
    if (!form.title_th.trim() || !form.excerpt_th.trim() || !form.description_th.trim() || !form.location_th.trim()) {
      setError("กรุณากรอกชื่อ คำโปรย รายละเอียด และสถานที่ภาษาไทย");
      setLocale("th");
      return;
    }
    if (!form.slug.trim() || !form.start_at || !form.end_at || !form.registration_close_at) {
      setError("กรุณากรอก slug วันเวลา และวันปิดรับสมัคร");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        slug: form.slug.trim(),
        title_th: form.title_th.trim(),
        title_en: form.title_en.trim() || null,
        excerpt_th: form.excerpt_th.trim(),
        excerpt_en: form.excerpt_en.trim() || null,
        description_th: form.description_th.trim(),
        description_en: form.description_en.trim() || null,
        cover_image: form.cover_image.trim() || null,
        start_at: fromDateTimeLocal(form.start_at),
        end_at: fromDateTimeLocal(form.end_at),
        location_th: form.location_th.trim(),
        location_en: form.location_en.trim() || null,
        map_url: form.map_url.trim() || null,
        capacity: Number(form.capacity),
        registration_close_at: fromDateTimeLocal(form.registration_close_at),
        status: form.status,
        is_featured: form.is_featured,
      };

      const saved = event
        ? await adminJson<{ event: AdminEvent }>(`/admin/events/${event.id}`, {
            method: "PUT",
            body: JSON.stringify(payload),
          })
        : await adminJson<{ event: AdminEvent }>("/admin/events", {
            method: "POST",
            body: JSON.stringify(payload),
          });

      let next = saved.event;
      if (coverFile) {
        const body = new FormData();
        body.append("cover", coverFile);
        const uploaded = await adminJson<{ event: AdminEvent }>(`/admin/events/${next.id}/cover`, {
          method: "POST",
          body,
        });
        next = uploaded.event;
        setCoverFile(null);
      }

      setForm(eventToForm(next));
      setSuccess("บันทึกงานแล้ว");
      onSaved(next);
    } catch (err) {
      setError(firstError(err, "บันทึกงานไม่สำเร็จ"));
    } finally {
      setSaving(false);
    }
  }

  const thai = locale === "th";

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <h1 className="text-2xl font-bold tracking-normal text-[#5B1D48]">{event ? "แก้ไขงาน" : "เพิ่มงาน"}</h1>
        <div className="flex flex-wrap gap-2">
          <LocaleTabs locale={locale} onChange={setLocale} />
          <AdminButton type="button" onClick={save} disabled={saving}>
            {saving ? "กำลังบันทึก..." : "บันทึก"}
          </AdminButton>
        </div>
      </div>
      <StatusMessage error={error} success={success} />

      <AdminCard className="grid gap-4 md:grid-cols-2">
        <AdminField label="Slug" required hint="ใช้ตัวพิมพ์เล็ก ตัวเลข และขีดกลาง เช่น lights-on-the-chao-phraya">
          <AdminInput value={form.slug} onChange={(e) => set("slug", e.target.value)} />
        </AdminField>
        <AdminField label="สถานะ" required>
          <select
            className="min-h-11 w-full rounded-xl border border-black/10 bg-white px-3.5 text-base"
            value={form.status}
            onChange={(e) => set("status", e.target.value as EventFormState["status"])}
          >
            <option value="draft">ฉบับร่าง</option>
            <option value="published">เผยแพร่</option>
          </select>
        </AdminField>
        <AdminField label={thai ? "ชื่องาน" : "Event title"} required={thai}>
          <AdminInput
            value={thai ? form.title_th : form.title_en}
            onChange={(e) => set(thai ? "title_th" : "title_en", e.target.value)}
          />
        </AdminField>
        <AdminField label={thai ? "สถานที่" : "Location"} required={thai}>
          <AdminInput
            value={thai ? form.location_th : form.location_en}
            onChange={(e) => set(thai ? "location_th" : "location_en", e.target.value)}
          />
        </AdminField>
        <div className="md:col-span-2">
          <AdminField label={thai ? "คำโปรย" : "Excerpt"} required={thai}>
            <AdminTextarea
              value={thai ? form.excerpt_th : form.excerpt_en}
              onChange={(e) => set(thai ? "excerpt_th" : "excerpt_en", e.target.value)}
            />
          </AdminField>
        </div>
        <div className="md:col-span-2">
          <AdminField
            label={thai ? "รายละเอียด" : "Description"}
            required={thai}
            hint="ใช้ข้อความธรรมดา หรือแท็กพื้นฐาน เช่น p, h2, strong, ul, li, a"
          >
            <AdminTextarea
              className="min-h-40"
              value={thai ? form.description_th : form.description_en}
              onChange={(e) => set(thai ? "description_th" : "description_en", e.target.value)}
            />
          </AdminField>
        </div>
      </AdminCard>

      <AdminCard className="grid gap-4 md:grid-cols-2">
        <AdminField label="เริ่มงาน" required>
          <AdminInput type="datetime-local" value={form.start_at} onChange={(e) => set("start_at", e.target.value)} />
        </AdminField>
        <AdminField label="จบงาน" required>
          <AdminInput type="datetime-local" value={form.end_at} onChange={(e) => set("end_at", e.target.value)} />
        </AdminField>
        <AdminField label="ปิดรับสมัคร" required>
          <AdminInput
            type="datetime-local"
            value={form.registration_close_at}
            onChange={(e) => set("registration_close_at", e.target.value)}
          />
        </AdminField>
        <AdminField label="โควตา" required hint={event ? `ลงทะเบียนแล้ว ${event.registered_count} ที่นั่ง` : undefined}>
          <AdminInput
            type="number"
            min={event?.registered_count || 1}
            value={form.capacity}
            onChange={(e) => set("capacity", e.target.value)}
          />
        </AdminField>
        <div className="md:col-span-2">
          <AdminField label="ลิงก์ Google Maps">
            <AdminInput value={form.map_url} onChange={(e) => set("map_url", e.target.value)} />
          </AdminField>
        </div>
        <label className="flex items-center gap-2 text-sm font-semibold tracking-normal text-[#5B1D48] md:col-span-2">
          <input
            type="checkbox"
            className="size-5 accent-[#AA4465]"
            checked={form.is_featured}
            onChange={(e) => set("is_featured", e.target.checked)}
          />
          ตั้งเป็นงานเด่นได้ 1 งาน
        </label>
      </AdminCard>

      <AdminCard>
        <ImageField
          label="รูป cover"
          value={form.cover_image}
          previewFile={coverFile}
          onUrlChange={(value) => set("cover_image", value)}
          onFileChange={setCoverFile}
        />
      </AdminCard>
    </div>
  );
}
