export type ContentPageId = "home" | "events" | "event_detail" | "contact" | "header" | "footer";

export type SiteContentItem = {
  id: number;
  key: string;
  type: "text" | "textarea" | "image" | "url";
  label: string;
  value_th: string;
  value_en: string | null;
  sort_order: number;
  updated_at: string | null;
};

export type SiteContentPage = {
  page: ContentPageId;
  updated_at: string | null;
  items: SiteContentItem[];
};

export const CMS_PAGES: { id: Exclude<ContentPageId, "header" | "footer">; title: string; href: string }[] = [
  { id: "home", title: "หน้าแรก", href: "/th" },
  { id: "events", title: "รวม event", href: "/th/events" },
  { id: "event_detail", title: "รายละเอียด event", href: "/th/events" },
  { id: "contact", title: "ติดต่อเรา", href: "/th/contact" },
];

const SECTION_RULES: Record<ContentPageId, { title: string; match: (key: string) => boolean }[]> = {
  home: [
    { title: "งานที่กำลังจะมาถึง", match: (key) => key.startsWith("list_") },
    { title: "About", match: (key) => key.startsWith("about_") },
    { title: "CTA", match: (key) => key.startsWith("cta_") },
  ],
  events: [{ title: "Banner", match: () => true }],
  event_detail: [
    { title: "หัวข้อและคำนำ", match: (key) => key === "form_title" || key === "form_intro" },
    {
      title: "ป้ายชื่อช่องกรอก",
      match: (key) => key.endsWith("_label") && !key.startsWith("submit") && !key.startsWith("submitting") && key !== "code_label" && !key.endsWith("_summary_label") && key !== "seat_option_label" && key !== "close_window_label",
    },
    { title: "Placeholder", match: (key) => key.endsWith("_placeholder") },
    { title: "ปุ่มกด", match: (key) => key === "submit_label" || key === "submitting_label" || key === "close_window_label" },
    {
      title: "ข้อความแจ้งเตือน",
      match: (key) => key.endsWith("_message") || key === "duplicate_warning",
    },
    {
      title: "ข้อความยืนยันสำเร็จ",
      match: (key) =>
        key.startsWith("success_") ||
        key === "code_label" ||
        key === "additional_code_hint" ||
        key.endsWith("_summary_label") ||
        key === "seat_option_label",
    },
  ],
  contact: [
    { title: "Banner", match: (key) => key.startsWith("banner_") },
    { title: "ข้อมูลติดต่อ", match: (key) => ["address_label", "address", "contact_label", "phone_label", "phone", "email_label", "email", "hours_label", "hours"].includes(key) },
    { title: "แผนที่", match: (key) => key.startsWith("map_") },
    { title: "โซเชียล", match: (key) => ["social_label", "facebook", "instagram", "line"].includes(key) },
  ],
  header: [
    { title: "โลโก้และชื่อเว็บ", match: (key) => key === "brand_name" || key.includes("logo") },
    { title: "เมนู", match: (key) => key.startsWith("nav_") },
    { title: "ปุ่ม CTA", match: (key) => key.includes("cta") },
  ],
  footer: [
    { title: "โลโก้และคำอธิบาย", match: (key) => key === "description" || key.includes("logo") },
    { title: "ที่อยู่และช่องทางติดต่อ", match: (key) => ["address", "phone", "email"].includes(key) },
    { title: "โซเชียล", match: (key) => ["facebook", "instagram", "line"].includes(key) },
    { title: "ลิขสิทธิ์", match: (key) => key === "copyright" },
  ],
};

export function isHeroContentKey(key: string) {
  return key.startsWith("hero_");
}

export function groupContentItems<T extends { key: string }>(page: ContentPageId, items: T[]) {
  const visible = items.filter((item) => !isHeroContentKey(item.key));
  const used = new Set<string>();
  const sections = SECTION_RULES[page]
    .map((section) => {
      const sectionItems = visible.filter((item) => section.match(item.key));
      sectionItems.forEach((item) => used.add(item.key));
      return { title: section.title, items: sectionItems };
    })
    .filter((section) => section.items.length > 0);

  const rest = visible.filter((item) => !used.has(item.key));
  if (rest.length > 0) sections.push({ title: "เนื้อหาอื่น", items: rest });
  return sections;
}

export function formatAdminDate(value: string | null | undefined) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("th-TH", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Bangkok",
  }).format(date);
}
