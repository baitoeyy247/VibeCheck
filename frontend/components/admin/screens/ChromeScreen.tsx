"use client";

import { ContentEditor } from "@/components/admin/ContentEditor";

const PAGES = [
  { id: "header" as const, title: "Header" },
  { id: "footer" as const, title: "Footer" },
];

export function ChromeScreen() {
  return <ContentEditor pages={PAGES} title="Header & Footer" viewHref="/th" />;
}
