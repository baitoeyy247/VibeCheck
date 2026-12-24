"use client";

import { useEffect, useMemo, useState } from "react";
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
  formatAdminDate,
  groupContentItems,
  isHeroContentKey,
  type ContentPageId,
  type SiteContentItem,
  type SiteContentPage,
} from "@/lib/adminContent";

type DraftItem = SiteContentItem & { file?: File | null };

export function ContentEditor({
  pages,
  title,
  viewHref,
}: {
  pages: { id: ContentPageId; title: string }[];
  title: string;
  viewHref: string;
}) {
  const [locale, setLocale] = useState<"th" | "en">("th");
  const [drafts, setDrafts] = useState<Record<string, DraftItem[]>>({});
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const pageKey = pages.map((page) => page.id).join(",");

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;
    Promise.all(pages.map((page) => adminJson<SiteContentPage>(`/admin/contents/${page.id}`, { signal: controller.signal })))
      .then((payloads) => {
        if (cancelled) return;
        const next: Record<string, DraftItem[]> = {};
        let latest: string | null = null;
        payloads.forEach((payload) => {
          next[payload.page] = payload.items.map((item) => ({ ...item, value_en: item.value_en ?? "", file: null }));
          if (payload.updated_at && (!latest || payload.updated_at > latest)) latest = payload.updated_at;
        });
        setDrafts(next);
        setUpdatedAt(latest);
      })
      .catch((err) => {
        if (!cancelled) setError(firstError(err, "โหลดเนื้อหาไม่สำเร็จ"));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
      controller.abort();
    };
    // Reload when the edited page set changes, not when the parent recreates the array.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageKey]);

  const missingThai = useMemo(() => {
    return Object.values(drafts)
      .flat()
      .some((item) => !isHeroContentKey(item.key) && !item.value_th.trim());
  }, [drafts]);

  function updateItem(page: string, key: string, patch: Partial<DraftItem>) {
    setDrafts((current) => ({
      ...current,
      [page]: (current[page] ?? []).map((item) => (item.key === key ? { ...item, ...patch } : item)),
    }));
  }

  async function save() {
    setError("");
    setSuccess("");
    if (missingThai) {
      setError("กรุณากรอกข้อความภาษาไทยให้ครบทุกช่อง");
      setLocale("th");
      return;
    }

    setSaving(true);
    try {
      for (const page of pages) {
        const items = (drafts[page.id] ?? []).filter((item) => !isHeroContentKey(item.key));
        const savedItems = [];
        for (const item of items) {
          let valueTh = item.value_th.trim();
          const valueEn = (item.value_en ?? "").trim();
          if (item.file) {
            const uploaded = await uploadFile(item.file);
            valueTh = uploaded;
          }
          savedItems.push({
            key: item.key,
            value_th: valueTh,
            value_en: valueEn || null,
          });
        }
        const payload = await adminJson<SiteContentPage>(`/admin/contents/${page.id}`, {
          method: "PUT",
          body: JSON.stringify({ items: savedItems }),
        });
        setDrafts((current) => ({
          ...current,
          [page.id]: payload.items.map((item) => ({ ...item, value_en: item.value_en ?? "", file: null })),
        }));
        setUpdatedAt(payload.updated_at);
      }
      setSuccess("บันทึกเนื้อหาแล้ว");
    } catch (err) {
      setError(firstError(err, "บันทึกไม่สำเร็จ"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-normal text-[#5B1D48]">{title}</h1>
          <p className="mt-1 text-sm tracking-normal text-[#5E5668]">แก้ไขล่าสุด {formatAdminDate(updatedAt)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <LocaleTabs locale={locale} onChange={setLocale} />
          <a
            href={viewHref}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#F28B82] bg-white px-4 text-sm font-semibold text-[#9D3F5B]"
          >
            ดูหน้าเว็บ
          </a>
          <AdminButton type="button" onClick={save} disabled={saving || loading}>
            {saving ? "กำลังบันทึก..." : "บันทึก"}
          </AdminButton>
        </div>
      </div>

      <StatusMessage error={error} success={success} />
      {loading ? <AdminCard>กำลังโหลดเนื้อหา...</AdminCard> : null}

      {pages.map((page) => (
        <div key={page.id} className="space-y-4">
          {pages.length > 1 ? <h2 className="text-xl font-bold tracking-normal text-[#5B1D48]">{page.title}</h2> : null}
          {groupContentItems(page.id, drafts[page.id] ?? []).map((section) => (
            <AdminCard key={`${page.id}-${section.title}`} className="space-y-4">
              <h3 className="text-lg font-bold tracking-normal text-[#5B1D48]">{section.title}</h3>
              {section.items.map((item) => {
                const value = locale === "th" ? item.value_th : (item.value_en ?? "");
                const required = locale === "th";
                if (item.type === "image") {
                  return (
                    <ImageField
                      key={item.key}
                      label={item.label}
                      required
                      value={item.value_th}
                      previewFile={item.file}
                      onUrlChange={(next) => updateItem(page.id, item.key, { value_th: next })}
                      onFileChange={(file) => updateItem(page.id, item.key, { file })}
                    />
                  );
                }
                const onChange = (next: string) =>
                  updateItem(page.id, item.key, locale === "th" ? { value_th: next } : { value_en: next });
                return (
                  <AdminField
                    key={item.key}
                    label={item.label}
                    required={required}
                    hint={locale === "en" ? "เว้นว่างได้ ถ้าไม่กรอก หน้าเว็บจะใช้ภาษาไทยแทน" : undefined}
                  >
                    {item.type === "textarea" ? (
                      <AdminTextarea value={value} onChange={(event) => onChange(event.target.value)} />
                    ) : (
                      <AdminInput
                        value={value}
                        onChange={(event) => onChange(event.target.value)}
                        type={item.type === "url" ? "url" : "text"}
                      />
                    )}
                  </AdminField>
                );
              })}
            </AdminCard>
          ))}
        </div>
      ))}
    </div>
  );
}

async function uploadFile(file: File) {
  const body = new FormData();
  body.append("file", file);
  const payload = await adminJson<{ url: string }>("/admin/uploads", { method: "POST", body });
  return payload.url;
}
