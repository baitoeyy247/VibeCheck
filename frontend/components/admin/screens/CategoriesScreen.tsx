"use client";

import { useEffect, useState } from "react";
import {
  AdminButton,
  AdminCard,
  AdminField,
  AdminInput,
  ConfirmDialog,
  StatusMessage,
} from "@/components/admin/AdminUi";
import { adminJson, firstError } from "@/lib/adminApi";
import type { AdminCategory } from "@/lib/adminEvents";

const emptyForm = { name: "", slug: "" };

export function CategoriesScreen() {
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState<AdminCategory | null>(null);
  const [pending, setPending] = useState<AdminCategory | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    const payload = await adminJson<{ categories: AdminCategory[] }>("/categories");
    setCategories(payload.categories);
  }

  useEffect(() => {
    adminJson<{ categories: AdminCategory[] }>("/categories")
      .then((payload) => setCategories(payload.categories))
      .catch((err) => setError(firstError(err, "โหลดหมวดหมู่ไม่สำเร็จ")));
  }, []);

  function startEdit(category: AdminCategory) {
    setEditing(category);
    setForm({ name: category.name, slug: category.slug });
    setError("");
    setSuccess("");
  }

  function resetForm() {
    setEditing(null);
    setForm(emptyForm);
  }

  async function save() {
    if (!form.name.trim() || !form.slug.trim()) {
      setError("กรุณากรอกชื่อและ slug ของหมวดหมู่");
      return;
    }

    setBusy(true);
    setError("");
    setSuccess("");
    try {
      const body = JSON.stringify({ name: form.name.trim(), slug: form.slug.trim() });
      if (editing) {
        await adminJson(`/categories/${editing.id}`, { method: "PUT", body });
        setSuccess("บันทึกหมวดหมู่แล้ว");
      } else {
        await adminJson("/categories", { method: "POST", body });
        setSuccess("เพิ่มหมวดหมู่แล้ว");
      }
      resetForm();
      await load();
    } catch (err) {
      setError(firstError(err, "บันทึกหมวดหมู่ไม่สำเร็จ"));
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!pending) return;
    setBusy(true);
    setError("");
    try {
      await adminJson(`/categories/${pending.id}`, { method: "DELETE" });
      if (editing?.id === pending.id) resetForm();
      setPending(null);
      await load();
    } catch (err) {
      setError(firstError(err, "ลบหมวดหมู่ไม่สำเร็จ"));
      setPending(null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-normal text-[#5B1D48]">หมวดหมู่</h1>
      <StatusMessage error={error} success={success} />
      <AdminCard className="grid gap-4 md:grid-cols-2">
        <AdminField label="ชื่อหมวดหมู่" required>
          <AdminInput value={form.name} onChange={(e) => setForm((current) => ({ ...current, name: e.target.value }))} />
        </AdminField>
        <AdminField label="Slug" required hint="ใช้ตัวพิมพ์เล็ก ตัวเลข และขีดกลาง เช่น live">
          <AdminInput value={form.slug} onChange={(e) => setForm((current) => ({ ...current, slug: e.target.value }))} />
        </AdminField>
        <div className="flex flex-wrap gap-2 md:col-span-2">
          <AdminButton type="button" onClick={save} disabled={busy}>
            {busy ? "กำลังบันทึก..." : editing ? "บันทึกการแก้ไข" : "เพิ่มหมวดหมู่"}
          </AdminButton>
          {editing ? (
            <AdminButton type="button" tone="secondary" onClick={resetForm} disabled={busy}>
              ยกเลิก
            </AdminButton>
          ) : null}
        </div>
      </AdminCard>
      <AdminCard className="overflow-x-auto p-0 md:p-0">
        <table className="min-w-[520px] w-full text-left text-sm tracking-normal">
          <thead className="bg-[#FDECEB] text-[#5B1D48]">
            <tr>
              <th className="px-4 py-3 font-semibold">ชื่อ</th>
              <th className="px-4 py-3 font-semibold">Slug</th>
              <th className="px-4 py-3 font-semibold">จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((category) => (
              <tr key={category.id} className="border-t border-[#F0E2E4]">
                <td className="px-4 py-3 font-semibold">{category.name}</td>
                <td className="px-4 py-3">{category.slug}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="font-semibold text-[#9D3F5B] hover:underline"
                      onClick={() => startEdit(category)}
                    >
                      แก้ไข
                    </button>
                    <button
                      type="button"
                      className="font-semibold text-[#B42318] hover:underline"
                      onClick={() => setPending(category)}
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
        title="ยืนยันการลบหมวดหมู่"
        body={`ต้องการลบหมวดหมู่ "${pending?.name ?? ""}" หรือไม่ งานที่ผูกหมวดหมู่นี้จะถูกถอดออก`}
        busy={busy}
        onCancel={() => setPending(null)}
        onConfirm={remove}
      />
    </div>
  );
}
