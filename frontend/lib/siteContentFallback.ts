import { resolveContentMedia } from "@/lib/backendApi";
import type { ContentPage, SiteContent, SiteContentType } from "@/types/siteContent";

type FallbackRow = {
  page: ContentPage;
  key: string;
  type: SiteContentType;
  value_th: string;
  value_en: string | null;
};

const imageKeys = new Set(["logo", "about_image", "cta_image", "banner_image"]);

const fallbackRows: FallbackRow[] = [
  { page: "header", key: "logo", type: "image", value_th: "/images/vibecheck-logo.png", value_en: null },
  { page: "header", key: "brand_name", type: "text", value_th: "VibeCheck", value_en: "VibeCheck" },
  { page: "header", key: "nav_home", type: "text", value_th: "หน้าแรก", value_en: "Home" },
  { page: "header", key: "nav_events", type: "text", value_th: "อีเวนต์", value_en: "Event" },
  { page: "header", key: "nav_event_detail", type: "text", value_th: "รายละเอียดงาน", value_en: "Event details" },
  { page: "header", key: "nav_contact", type: "text", value_th: "ติดต่อเรา", value_en: "Contact Us" },
  { page: "header", key: "cta_label", type: "text", value_th: "ติดต่อเรา", value_en: "Contact Us" },

  { page: "home", key: "hero_kicker", type: "text", value_th: "ไม่มีค่าบัตร", value_en: "No ticket fee" },
  { page: "home", key: "hero_title", type: "text", value_th: "รวมคอนเสิร์ตฟรี ที่นั่งมีจำกัด", value_en: "Free concerts, limited seats" },
  { page: "home", key: "hero_subtitle", type: "textarea", value_th: "เลือกงานดนตรีที่เปิดให้ลงทะเบียนฟรี แล้วจองที่นั่งก่อนโควตาเต็ม", value_en: "Browse concerts you can register for at no cost, and reserve a seat before the quota fills." },
  { page: "home", key: "hero_cta", type: "text", value_th: "ดูงานทั้งหมด", value_en: "Browse concerts" },
  { page: "home", key: "list_heading", type: "text", value_th: "งานที่กำลังจะมาถึง", value_en: "Upcoming events" },
  { page: "home", key: "list_button_text", type: "text", value_th: "ดูอีเวนต์ทั้งหมด", value_en: "View all events" },
  { page: "home", key: "list_button_link", type: "text", value_th: "/events", value_en: "/events" },
  { page: "home", key: "about_title", type: "text", value_th: "เสียงดนตรีดีๆ ที่เข้าถึงได้ทุกคน", value_en: "Great Live Music, Open to All" },
  { page: "home", key: "about_lead", type: "textarea", value_th: "เพราะทุกจังหวะของดนตรีสดมีเสน่ห์เฉพาะตัว VibeCheck จึงคัดสรรเวทีคอนเสิร์ตชมฟรีมาเชื่อมโยงศิลปินและผู้ฟังให้ใกล้กันยิ่งขึ้น", value_en: "Every live performance carries its own magic. VibeCheck curates free-entry stages to bring artists and audiences closer together." },
  { page: "home", key: "about_detail", type: "textarea", value_th: "เพียงเลือกคอนเสิร์ตที่คุณอยากไปสัมผัสบรรยากาศจริง กรอกข้อมูลไม่กี่ขั้นตอน ก็พร้อมรับบัตรเข้างานได้ก่อนใคร", value_en: "Simply choose the concert you want to experience, register in a few quick steps, and claim your entry pass ahead of the crowd." },
  { page: "home", key: "about_image", type: "image", value_th: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1600&q=80", value_en: null },
  { page: "home", key: "about_point_1_label", type: "text", value_th: "ชมฟรี", value_en: "Free entry" },
  { page: "home", key: "about_point_1", type: "text", value_th: "ทุกงานชมฟรี ไม่มีค่าบัตร", value_en: "Every show is free to enter" },
  { page: "home", key: "about_point_2_label", type: "text", value_th: "ที่นั่งคงเหลือ", value_en: "Seats in view" },
  { page: "home", key: "about_point_2", type: "text", value_th: "เห็นจำนวนที่นั่งที่เหลือก่อนตัดสินใจ", value_en: "See how many seats are still open" },
  { page: "home", key: "about_point_3_label", type: "text", value_th: "ลงทะเบียน", value_en: "Register" },
  { page: "home", key: "about_point_3", type: "text", value_th: "ลงทะเบียนไม่กี่ขั้นตอน ปิดรับเมื่อครบโควตา", value_en: "Register in a few steps, and we close when the quota is full" },
  { page: "home", key: "cta_title", type: "text", value_th: "พร้อมจองที่นั่งงานถัดไปหรือยัง", value_en: "Ready to reserve the next show?" },
  { page: "home", key: "cta_body", type: "textarea", value_th: "เลือกคอนเสิร์ตที่ใช่ แล้วลงทะเบียนก่อนที่นั่งจะเต็ม ทุกงานไม่มีค่าบัตร", value_en: "Pick a concert and register before the seats are gone. Every show is free." },
  { page: "home", key: "cta_button", type: "text", value_th: "สำรวจอีเวนต์ทั้งหมด", value_en: "Explore all events" },
  { page: "home", key: "cta_contact", type: "text", value_th: "ติดต่อทีมงาน", value_en: "Contact the team" },
  { page: "home", key: "cta_image", type: "image", value_th: "https://images.unsplash.com/photo-1429962714451-bb934ecdc4ec?auto=format&fit=crop&w=2000&q=80", value_en: null },

  { page: "events", key: "banner_title", type: "text", value_th: "รวมกิจกรรมทั้งหมด", value_en: "All Events" },
  { page: "events", key: "banner_subtitle", type: "textarea", value_th: "คอนเสิร์ตชมฟรีแบบยืนชม ไม่มีค่าบัตร\nเลือกงานแล้วลงทะเบียนก่อนโควตาเต็ม", value_en: "Free standing-room concerts, with no ticket price.\nPick a show and register before the quota fills." },
  { page: "events", key: "banner_image", type: "image", value_th: "/images/bsnner-event.jpg", value_en: null },

  { page: "event_detail", key: "form_title", type: "text", value_th: "ลงทะเบียนเข้างาน", value_en: "Register for this event" },
  { page: "event_detail", key: "form_intro", type: "textarea", value_th: "งานนี้ชมฟรี กรอกข้อมูลเพื่อรับรหัสเข้างาน แล้วนำมาแสดงตอนถึงสถานที่", value_en: "This show is free. Register to receive an entry code, then show it at the door." },
  { page: "event_detail", key: "first_name_label", type: "text", value_th: "ชื่อ", value_en: "First name" },
  { page: "event_detail", key: "last_name_label", type: "text", value_th: "นามสกุล", value_en: "Last name" },
  { page: "event_detail", key: "email_label", type: "text", value_th: "อีเมล", value_en: "Email" },
  { page: "event_detail", key: "phone_label", type: "text", value_th: "เบอร์โทรศัพท์", value_en: "Phone" },
  { page: "event_detail", key: "company_label", type: "text", value_th: "บริษัท / สถาบัน", value_en: "Company / Institution" },
  { page: "event_detail", key: "consent_label", type: "textarea", value_th: "ฉันยินยอมให้ใช้ข้อมูลนี้เพื่อลงทะเบียนเข้างาน", value_en: "I agree to the use of these details for event registration." },
  { page: "event_detail", key: "submit_label", type: "text", value_th: "ยืนยันการลงทะเบียน", value_en: "Confirm registration" },
  { page: "event_detail", key: "success_title", type: "text", value_th: "ลงทะเบียนสำเร็จ", value_en: "You're registered" },
  { page: "event_detail", key: "success_body", type: "textarea", value_th: "เก็บรหัสนี้ไว้ แล้วแคปหน้าจอเพื่อแสดงตอนเข้างาน", value_en: "Keep this code and screenshot it to show at the entrance." },
  { page: "event_detail", key: "code_label", type: "text", value_th: "รหัสการลงทะเบียน", value_en: "Registration code" },
  { page: "event_detail", key: "seats_label", type: "text", value_th: "จำนวนที่นั่งที่ต้องการจอง", value_en: "Number of seats" },
  { page: "event_detail", key: "first_name_placeholder", type: "text", value_th: "กรอกชื่อ", value_en: "Enter first name" },
  { page: "event_detail", key: "last_name_placeholder", type: "text", value_th: "กรอกนามสกุล", value_en: "Enter last name" },
  { page: "event_detail", key: "email_placeholder", type: "text", value_th: "กรอกอีเมล", value_en: "Enter email" },
  { page: "event_detail", key: "phone_placeholder", type: "text", value_th: "กรอกเบอร์โทรศัพท์", value_en: "Enter phone number" },
  { page: "event_detail", key: "company_placeholder", type: "text", value_th: "กรอกบริษัท / สถาบัน (ถ้ามี)", value_en: "Company / Institution (optional)" },
  { page: "event_detail", key: "submitting_label", type: "text", value_th: "กำลังส่งข้อมูล", value_en: "Sending" },
  { page: "event_detail", key: "required_message", type: "text", value_th: "กรุณากรอกข้อมูลนี้", value_en: "This field is required" },
  { page: "event_detail", key: "email_invalid_message", type: "text", value_th: "รูปแบบอีเมลไม่ถูกต้อง", value_en: "Enter a valid email address" },
  { page: "event_detail", key: "phone_incomplete_message", type: "text", value_th: "กรอกเบอร์โทรให้ครบ 9–10 หลัก", value_en: "Enter all 9–10 digits" },
  { page: "event_detail", key: "phone_invalid_message", type: "text", value_th: "เบอร์โทรต้องขึ้นต้นด้วย 0 และมี 9–10 หลัก", value_en: "Enter a 9–10 digit number starting with 0" },
  { page: "event_detail", key: "seats_invalid_message", type: "text", value_th: "เลือกได้ตั้งแต่ 1 ที่นั่ง และไม่เกินที่นั่งคงเหลือ", value_en: "Choose from 1 seat up to the seats still available" },
  { page: "event_detail", key: "max_length_message", type: "text", value_th: "ต้องไม่เกิน {max} ตัวอักษร", value_en: "Must be at most {max} characters" },
  { page: "event_detail", key: "duplicate_warning", type: "textarea", value_th: "อีเมลนี้เคยลงทะเบียนแล้ว หากลงเพิ่มจะได้รับรหัสใหม่", value_en: "This email is already registered. Registering again will issue a new code." },
  { page: "event_detail", key: "quota_full_message", type: "text", value_th: "โควตาของงานนี้เต็มแล้ว", value_en: "This event is at capacity." },
  { page: "event_detail", key: "registration_closed_message", type: "text", value_th: "ปิดรับสมัครแล้ว", value_en: "Registration is closed." },
  { page: "event_detail", key: "event_past_message", type: "text", value_th: "งานนี้ผ่านไปแล้ว", value_en: "This event has already ended." },
  { page: "event_detail", key: "consent_required_message", type: "text", value_th: "กรุณายินยอมก่อนส่งแบบฟอร์ม", value_en: "Please give consent before submitting." },
  { page: "event_detail", key: "invalid_message", type: "text", value_th: "ข้อมูลไม่ถูกต้อง", value_en: "Some details are invalid." },
  { page: "event_detail", key: "additional_code_hint", type: "textarea", value_th: "นี่คือการลงทะเบียนเพิ่ม รหัสด้านบนเป็นรหัสใหม่ เก็บรหัสนี้ไว้ แล้วแคปหน้าจอเพื่อแสดงตอนเข้างาน", value_en: "This is an additional registration. The code above is a new code. Keep it and take a screenshot to show at the event." },
  { page: "event_detail", key: "name_summary_label", type: "text", value_th: "ชื่อผู้จอง", value_en: "Name" },
  { page: "event_detail", key: "event_summary_label", type: "text", value_th: "ชื่องาน", value_en: "Event" },
  { page: "event_detail", key: "seats_summary_label", type: "text", value_th: "จำนวนที่นั่ง", value_en: "Seats" },
  { page: "event_detail", key: "seat_option_label", type: "text", value_th: "{count} ที่นั่ง", value_en: "{count} seats" },
  { page: "event_detail", key: "close_window_label", type: "text", value_th: "ปิดหน้าต่าง", value_en: "Close window" },
  { page: "event_detail", key: "seats_decrease_label", type: "text", value_th: "ลดจำนวนที่นั่ง", value_en: "Decrease seats" },
  { page: "event_detail", key: "seats_increase_label", type: "text", value_th: "เพิ่มจำนวนที่นั่ง", value_en: "Increase seats" },

  { page: "contact", key: "banner_title", type: "text", value_th: "ติดต่อเรา", value_en: "Contact Us" },
  { page: "contact", key: "banner_subtitle", type: "textarea", value_th: "หากคุณมีคำถามหรือต้องการสอบถามข้อมูลเพิ่มเติม\nสามารถติดต่อเราได้ทางช่องทางด้านล่างนี้", value_en: "If you have any questions or need more information,\nplease feel free to reach out to us via the channels below." },
  { page: "contact", key: "address_label", type: "text", value_th: "ที่อยู่", value_en: "Address" },
  { page: "contact", key: "address", type: "textarea", value_th: "ศูนย์หนังสือจุฬาฯ ชั้น 17 อาคารวิทยกิตติ์, ถ. พญาไท แขวงวังใหม่ เขตปทุมวัน กรุงเทพมหานคร 10330", value_en: "Chula Book Center, 17th Floor, Wittayakit Building, Phaya Thai Rd, Wang Mai, Pathum Wan, Bangkok 10330" },
  { page: "contact", key: "contact_label", type: "text", value_th: "ช่องทางติดต่อ", value_en: "Contact Info" },
  { page: "contact", key: "phone_label", type: "text", value_th: "เบอร์โทรศัพท์", value_en: "Phone" },
  { page: "contact", key: "phone", type: "text", value_th: "02-123-4567", value_en: "02-123-4567" },
  { page: "contact", key: "email_label", type: "text", value_th: "อีเมล", value_en: "Email" },
  { page: "contact", key: "email", type: "text", value_th: "contact@vibecheek.com", value_en: "contact@vibecheek.com" },
  { page: "contact", key: "hours_label", type: "text", value_th: "เวลาทำการ", value_en: "Opening Hours" },
  { page: "contact", key: "hours", type: "text", value_th: "09:30 - 18:30 น.", value_en: "09:30 - 18:30" },
  { page: "contact", key: "map_label", type: "text", value_th: "แผนที่", value_en: "Map" },
  { page: "contact", key: "map_embed_url", type: "url", value_th: "https://www.google.com/maps/search/?api=1&query=Chula+Book+Center,+Wittayakit+Building,+Phaya+Thai+Rd,+Wang+Mai,+Pathum+Wan,+Bangkok+10330", value_en: "https://www.google.com/maps/search/?api=1&query=Chula+Book+Center,+Wittayakit+Building,+Phaya+Thai+Rd,+Wang+Mai,+Pathum+Wan,+Bangkok+10330" },
  { page: "contact", key: "social_label", type: "text", value_th: "ติดตามเรา", value_en: "Follow Us" },
  { page: "contact", key: "facebook", type: "url", value_th: "https://www.facebook.com", value_en: "https://www.facebook.com" },
  { page: "contact", key: "instagram", type: "url", value_th: "https://www.instagram.com", value_en: "https://www.instagram.com" },
  { page: "contact", key: "line", type: "url", value_th: "https://line.me", value_en: "https://line.me" },

  { page: "footer", key: "logo", type: "image", value_th: "/images/vibecheck-logo.png", value_en: null },
  { page: "footer", key: "description", type: "textarea", value_th: "รวมคอนเสิร์ตฟรี\nที่เปิดให้ลงทะเบียน\nจองที่นั่งก่อนโควตาเต็ม", value_en: "Free concerts you can register for.\nReserve a seat before the quota fills." },
  { page: "footer", key: "address", type: "text", value_th: "ศูนย์หนังสือจุฬาฯ ชั้น 17 อาคารวิทยกิตติ์, ถ. พญาไท แขวงวังใหม่ เขตปทุมวัน กรุงเทพมหานคร 10330", value_en: "Chula Book Center, 17th Floor, Wittayakit Building, Phaya Thai Rd, Wang Mai, Pathum Wan, Bangkok 10330" },
  { page: "footer", key: "email", type: "text", value_th: "contact@vibecheek.com", value_en: "contact@vibecheek.com" },
  { page: "footer", key: "phone", type: "text", value_th: "02-123-4567", value_en: "02-123-4567" },
  { page: "footer", key: "facebook", type: "url", value_th: "https://www.facebook.com", value_en: null },
  { page: "footer", key: "instagram", type: "url", value_th: "https://www.instagram.com", value_en: null },
  { page: "footer", key: "line", type: "url", value_th: "https://line.me", value_en: null },
  { page: "footer", key: "copyright", type: "text", value_th: "© 2026 VibeCheck สงวนลิขสิทธิ์", value_en: "© 2026 VibeCheck. All rights reserved." },
];

export function fallbackSiteContents(locale: string, page?: string): SiteContent[] {
  const resolvedLocale = locale === "en" ? "en" : "th";
  const rows = page ? fallbackRows.filter((row) => row.page === page) : fallbackRows;

  return rows.map((row, index) => {
    const localized =
      resolvedLocale === "en" && typeof row.value_en === "string" && row.value_en.trim() !== ""
        ? row.value_en
        : row.value_th;
    const value = imageKeys.has(row.key) ? resolveContentMedia(localized) : localized;

    return {
      id: index + 1,
      page: row.page,
      key: row.key,
      type: row.type,
      label: row.key,
      value_th: value,
      value_en: value,
      sort_order: index + 1,
    };
  });
}
