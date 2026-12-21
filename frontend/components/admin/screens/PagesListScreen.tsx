"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AdminCard, StatusMessage } from "@/components/admin/AdminUi";
import { adminJson, firstError } from "@/lib/adminApi";
import { CMS_PAGES, formatAdminDate, type SiteContentPage } from "@/lib/adminContent";

export function PagesListScreen() {
  const [rows, setRows] = useState<{ id: string; title: string; updated_at: string | null }[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all(CMS_PAGES.map((page) => adminJson<SiteContentPage>(`/admin/contents/${page.id}`)))
      .then((payloads) => {
        setRows(
          CMS_PAGES.map((page, index) => ({
            id: page.id,
            title: page.title,
            updated_at: payloads[index]?.updated_at ?? null,
          })),
        );
      })
      .catch((err) => setError(firstError(err, "โหลดรายการหน้าไม่สำเร็จ")));
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-normal text-[#5B1D48]">Pages</h1>
      <StatusMessage error={error} />
      <AdminCard className="overflow-x-auto p-0 md:p-0">
        <table className="min-w-full text-left text-sm tracking-normal">
          <thead className="bg-[#FDECEB] text-[#5B1D48]">
            <tr>
              <th className="px-4 py-3 font-semibold">หน้า</th>
              <th className="px-4 py-3 font-semibold">แก้ไขล่าสุด</th>
              <th className="px-4 py-3 font-semibold">จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-[#F0E2E4]">
                <td className="px-4 py-3 font-semibold">{row.title}</td>
                <td className="px-4 py-3">{formatAdminDate(row.updated_at)}</td>
                <td className="px-4 py-3">
                  <Link href={`/admin/pages/${row.id}`} className="font-semibold text-[#9D3F5B] underline-offset-4 hover:underline">
                    แก้ไขเนื้อหา
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </AdminCard>
    </div>
  );
}
