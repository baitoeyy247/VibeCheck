"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ContentEditor } from "@/components/admin/ContentEditor";
import { adminJson } from "@/lib/adminApi";
import { CMS_PAGES, type ContentPageId } from "@/lib/adminContent";
import type { AdminEventList } from "@/lib/adminEvents";

export function PageEditorScreen() {
  const params = useParams<{ page: string }>();
  const page = CMS_PAGES.find((item) => item.id === params.page);
  const [detailHref, setDetailHref] = useState("/th/events");
  const viewHref = page?.id === "event_detail" ? detailHref : (page?.href ?? "/th");

  useEffect(() => {
    if (page?.id !== "event_detail") return;

    const controller = new AbortController();
    adminJson<AdminEventList>("/admin/events?per_page=100", { signal: controller.signal })
      .then((payload) => {
        const featured = payload.data.find((event) => event.is_featured && event.status === "published");
        const published = payload.data.find((event) => event.status === "published");
        const slug = featured?.slug ?? published?.slug;
        setDetailHref(slug ? `/th/events/${slug}` : "/th/events");
      })
      .catch(() => {
        if (!controller.signal.aborted) setDetailHref("/th/events");
      });
    return () => controller.abort();
  }, [page?.id]);

  if (!page) {
    return <p className="text-sm tracking-normal text-[#B42318]">ไม่พบหน้านี้ใน CMS</p>;
  }

  return (
    <ContentEditor
      pages={[{ id: page.id as ContentPageId, title: page.title }]}
      title={page.title}
      viewHref={viewHref}
    />
  );
}
