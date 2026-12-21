"use client";

import { useEffect, useState } from "react";
import { AdminButton, AdminField, AdminInput } from "@/components/admin/AdminUi";
import { resolveMediaUrl } from "@/lib/backendApi";

function previewSrc(value: string) {
  if (!value) return "";
  if (value.startsWith("blob:") || value.startsWith("/images/")) return value;
  return resolveMediaUrl(value);
}

export function ImageField({
  label,
  value,
  required,
  previewFile,
  onUrlChange,
  onFileChange,
}: {
  label: string;
  value: string;
  required?: boolean;
  previewFile?: File | null;
  onUrlChange: (value: string) => void;
  onFileChange: (file: File | null) => void;
}) {
  const [filePreview, setFilePreview] = useState("");
  const preview = previewFile ? filePreview || previewSrc(value) : previewSrc(value);

  useEffect(() => {
    if (!previewFile) return;
    const url = URL.createObjectURL(previewFile);
    const frame = window.requestAnimationFrame(() => setFilePreview(url));
    return () => {
      window.cancelAnimationFrame(frame);
      URL.revokeObjectURL(url);
      setFilePreview("");
    };
  }, [previewFile]);

  return (
    <AdminField label={label} required={required} hint="รองรับ jpg, png, webp ขนาดไม่เกิน 2MB">
      <div className="space-y-3">
        {preview ? (
          // Admin previews can be local blobs or Laravel storage URLs.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="" className="h-40 w-full rounded-xl bg-[#F8F4F2] object-contain md:h-52" />
        ) : (
          <div className="flex h-40 items-center justify-center rounded-xl bg-[#FDECEB] text-sm text-[#5E5668] md:h-52">
            ยังไม่มีรูป
          </div>
        )}
        <AdminInput
          value={value}
          onChange={(event) => onUrlChange(event.target.value)}
          placeholder="วางลิงก์รูป หรืออัปโหลดไฟล์ด้านล่าง"
        />
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-[#F28B82] bg-white px-4 text-sm font-semibold text-[#9D3F5B]">
            เลือกไฟล์
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0] ?? null;
                if (!file) {
                  onFileChange(null);
                  return;
                }
                if (file.size > 2 * 1024 * 1024) {
                  onFileChange(null);
                  window.alert("ขนาดไฟล์ต้องไม่เกิน 2MB");
                  event.target.value = "";
                  return;
                }
                onFileChange(file);
              }}
            />
          </label>
          {previewFile ? (
            <AdminButton type="button" tone="ghost" onClick={() => onFileChange(null)}>
              ยกเลิกไฟล์ที่เลือก
            </AdminButton>
          ) : null}
        </div>
      </div>
    </AdminField>
  );
}
