<?php

namespace Database\Seeders;

use App\Models\SiteContent;
use Illuminate\Database\Seeder;

class SiteContentSeeder extends Seeder
{
    public function run(): void
    {
        foreach ($this->rows() as $row) {
            SiteContent::query()->updateOrCreate(
                ['page' => $row['page'], 'key' => $row['key']],
                $row,
            );
        }
    }

    /**
     * @return list<array{page: string, key: string, type: string, label: string, value_th: string, value_en: ?string, sort_order: int}>
     */
    private function rows(): array
    {
        return [
            $this->row('header', 'logo', 'image', 'โลโก้', '/images/vibecheck-logo.png', null, 1),
            $this->row('header', 'brand_name', 'text', 'ชื่อเว็บ', 'VibeCheck', 'VibeCheck', 2),
            $this->row('header', 'nav_home', 'text', 'เมนูหน้าแรก', 'หน้าแรก', 'Home', 3),
            $this->row('header', 'nav_events', 'text', 'เมนูรวม event', 'อีเวนต์', 'Event', 4),
            $this->row('header', 'nav_event_detail', 'text', 'เมนูรายละเอียด event', 'รายละเอียดงาน', 'Event details', 5),
            $this->row('header', 'nav_contact', 'text', 'เมนูติดต่อเรา', 'ติดต่อเรา', 'Contact Us', 6),
            $this->row('header', 'cta_label', 'text', 'คำบนปุ่ม CTA', 'ติดต่อเรา', 'Contact Us', 7),

            $this->row('home', 'hero_kicker', 'text', 'ข้อความนำ', 'ไม่มีค่าบัตร', 'No ticket fee', 1),
            $this->row('home', 'hero_title', 'text', 'หัวข้อหลัก', 'รวมคอนเสิร์ตฟรี ที่นั่งมีจำกัด', 'Free concerts, limited seats', 2),
            $this->row('home', 'hero_subtitle', 'textarea', 'คำโปรย', 'เลือกงานดนตรีที่เปิดให้ลงทะเบียนฟรี แล้วจองที่นั่งก่อนโควตาเต็ม', 'Browse concerts you can register for at no cost, and reserve a seat before the quota fills.', 3),
            $this->row('home', 'hero_cta', 'text', 'ปุ่มนำทาง', 'ดูงานทั้งหมด', 'Browse concerts', 4),
            $this->row('home', 'list_heading', 'text', 'หัวข้อรายการ', 'งานที่กำลังจะมาถึง', 'Upcoming events', 5),
            $this->row('home', 'list_button_text', 'text', 'ข้อความปุ่ม', 'ดูอีเวนต์ทั้งหมด', 'View all events', 6),
            $this->row('home', 'list_button_link', 'text', 'ลิงก์ปุ่ม', '/events', '/events', 7),
            $this->row('home', 'about_title', 'text', 'หัวข้อเกี่ยวกับเรา', 'เสียงดนตรีดีๆ ที่เข้าถึงได้ทุกคน', 'Great Live Music, Open to All', 8),
            $this->row('home', 'about_lead', 'textarea', 'ข้อความเกี่ยวกับเรา', 'เพราะทุกจังหวะของดนตรีสดมีเสน่ห์เฉพาะตัว VibeCheck จึงคัดสรรเวทีคอนเสิร์ตชมฟรีมาเชื่อมโยงศิลปินและผู้ฟังให้ใกล้กันยิ่งขึ้น', 'Every live performance carries its own magic. VibeCheck curates free-entry stages to bring artists and audiences closer together.', 9),
            $this->row('home', 'about_detail', 'textarea', 'รายละเอียดเกี่ยวกับเรา', 'เพียงเลือกคอนเสิร์ตที่คุณอยากไปสัมผัสบรรยากาศจริง กรอกข้อมูลไม่กี่ขั้นตอน ก็พร้อมรับบัตรเข้างานได้ก่อนใคร', 'Simply choose the concert you want to experience, register in a few quick steps, and claim your entry pass ahead of the crowd.', 10),
            $this->row('home', 'about_image', 'image', 'รูปเกี่ยวกับเรา', 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1600&q=80', null, 11),
            $this->row('home', 'about_point_1_label', 'text', 'ป้ายจุดเด่น 1', 'ชมฟรี', 'Free entry', 12),
            $this->row('home', 'about_point_1', 'text', 'จุดเด่น 1', 'ทุกงานชมฟรี ไม่มีค่าบัตร', 'Every show is free to enter', 13),
            $this->row('home', 'about_point_2_label', 'text', 'ป้ายจุดเด่น 2', 'ที่นั่งคงเหลือ', 'Seats in view', 14),
            $this->row('home', 'about_point_2', 'text', 'จุดเด่น 2', 'เห็นจำนวนที่นั่งที่เหลือก่อนตัดสินใจ', 'See how many seats are still open', 15),
            $this->row('home', 'about_point_3_label', 'text', 'ป้ายจุดเด่น 3', 'ลงทะเบียน', 'Register', 16),
            $this->row('home', 'about_point_3', 'text', 'จุดเด่น 3', 'ลงทะเบียนไม่กี่ขั้นตอน ปิดรับเมื่อครบโควตา', 'Register in a few steps, and we close when the quota is full', 17),
            $this->row('home', 'cta_title', 'text', 'หัวข้อปิดท้าย', 'พร้อมจองที่นั่งงานถัดไปหรือยัง', 'Ready to reserve the next show?', 18),
            $this->row('home', 'cta_body', 'textarea', 'ข้อความปิดท้าย', 'เลือกคอนเสิร์ตที่ใช่ แล้วลงทะเบียนก่อนที่นั่งจะเต็ม ทุกงานไม่มีค่าบัตร', 'Pick a concert and register before the seats are gone. Every show is free.', 19),
            $this->row('home', 'cta_button', 'text', 'ปุ่มปิดท้าย', 'สำรวจอีเวนต์ทั้งหมด', 'Explore all events', 20),
            $this->row('home', 'cta_contact', 'text', 'ปุ่มติดต่อ', 'ติดต่อทีมงาน', 'Contact the team', 21),
            $this->row('home', 'cta_image', 'image', 'ภาพแบนเนอร์ปิดท้าย', 'https://images.unsplash.com/photo-1429962714451-bb934ecdc4ec?auto=format&fit=crop&w=2000&q=80', null, 22),

            $this->row('events', 'banner_title', 'text', 'หัวข้อแบนเนอร์', 'รวมกิจกรรมทั้งหมด', 'All Events', 1),
            $this->row('events', 'banner_subtitle', 'textarea', 'ข้อความแบนเนอร์', "คอนเสิร์ตชมฟรีแบบยืนชม ไม่มีค่าบัตร\nเลือกงานแล้วลงทะเบียนก่อนโควตาเต็ม", "Free standing-room concerts, with no ticket price.\nPick a show and register before the quota fills.", 2),
            $this->row('events', 'banner_image', 'image', 'ภาพแบนเนอร์', '/images/bsnner-event.jpg', null, 3),

            $this->row('event_detail', 'form_title', 'text', 'หัวข้อฟอร์ม', 'ลงทะเบียนเข้างาน', 'Register for this event', 1),
            $this->row('event_detail', 'form_intro', 'textarea', 'คำนำฟอร์ม', 'งานนี้ชมฟรี กรอกข้อมูลเพื่อรับรหัสเข้างาน แล้วนำมาแสดงตอนถึงสถานที่', 'This show is free. Register to receive an entry code, then show it at the door.', 2),
            $this->row('event_detail', 'first_name_label', 'text', 'ชื่อ', 'ชื่อ', 'First name', 3),
            $this->row('event_detail', 'last_name_label', 'text', 'นามสกุล', 'นามสกุล', 'Last name', 4),
            $this->row('event_detail', 'email_label', 'text', 'อีเมล', 'อีเมล', 'Email', 5),
            $this->row('event_detail', 'phone_label', 'text', 'เบอร์โทรศัพท์', 'เบอร์โทรศัพท์', 'Phone', 6),
            $this->row('event_detail', 'company_label', 'text', 'บริษัท / สถาบัน', 'บริษัท / สถาบัน', 'Company / Institution', 7),
            $this->row('event_detail', 'consent_label', 'textarea', 'ข้อความยินยอม', 'ฉันยินยอมให้ใช้ข้อมูลนี้เพื่อลงทะเบียนเข้างาน', 'I agree to the use of these details for event registration.', 8),
            $this->row('event_detail', 'submit_label', 'text', 'ปุ่มส่งฟอร์ม', 'ยืนยันการลงทะเบียน', 'Confirm registration', 9),
            $this->row('event_detail', 'success_title', 'text', 'หัวข้อเมื่อสำเร็จ', 'ลงทะเบียนสำเร็จ', "You're registered", 10),
            $this->row('event_detail', 'success_body', 'textarea', 'ข้อความเมื่อสำเร็จ', 'เก็บรหัสนี้ไว้ แล้วแคปหน้าจอเพื่อแสดงตอนเข้างาน', 'Keep this code and screenshot it to show at the entrance.', 11),
            $this->row('event_detail', 'code_label', 'text', 'ป้ายรหัสลงทะเบียน', 'รหัสการลงทะเบียน', 'Registration code', 12),
            $this->row('event_detail', 'seats_label', 'text', 'จำนวนที่นั่ง', 'จำนวนที่นั่งที่ต้องการจอง', 'Number of seats', 13),
            $this->row('event_detail', 'first_name_placeholder', 'text', 'placeholder ชื่อ', 'กรอกชื่อ', 'Enter first name', 14),
            $this->row('event_detail', 'last_name_placeholder', 'text', 'placeholder นามสกุล', 'กรอกนามสกุล', 'Enter last name', 15),
            $this->row('event_detail', 'email_placeholder', 'text', 'placeholder อีเมล', 'กรอกอีเมล', 'Enter email', 16),
            $this->row('event_detail', 'phone_placeholder', 'text', 'placeholder เบอร์โทรศัพท์', 'กรอกเบอร์โทรศัพท์', 'Enter phone number', 17),
            $this->row('event_detail', 'company_placeholder', 'text', 'placeholder บริษัท / สถาบัน', 'กรอกบริษัท / สถาบัน (ถ้ามี)', 'Company / Institution (optional)', 18),
            $this->row('event_detail', 'submitting_label', 'text', 'ปุ่มขณะส่งฟอร์ม', 'กำลังส่งข้อมูล', 'Sending', 19),
            $this->row('event_detail', 'required_message', 'text', 'แจ้งเตือนช่องว่าง', 'กรุณากรอกข้อมูลนี้', 'This field is required', 20),
            $this->row('event_detail', 'email_invalid_message', 'text', 'แจ้งเตือนอีเมลไม่ถูกต้อง', 'รูปแบบอีเมลไม่ถูกต้อง', 'Enter a valid email address', 21),
            $this->row('event_detail', 'phone_incomplete_message', 'text', 'แจ้งเตือนเบอร์ไม่ครบ', 'กรอกเบอร์โทรให้ครบ 9–10 หลัก', 'Enter all 9–10 digits', 22),
            $this->row('event_detail', 'phone_invalid_message', 'text', 'แจ้งเตือนเบอร์ไม่ถูกต้อง', 'เบอร์โทรต้องขึ้นต้นด้วย 0 และมี 9–10 หลัก', 'Enter a 9–10 digit number starting with 0', 23),
            $this->row('event_detail', 'seats_invalid_message', 'text', 'แจ้งเตือนจำนวนที่นั่ง', 'เลือกได้ตั้งแต่ 1 ที่นั่ง และไม่เกินที่นั่งคงเหลือ', 'Choose from 1 seat up to the seats still available', 24),
            $this->row('event_detail', 'max_length_message', 'text', 'แจ้งเตือนความยาวเกิน', 'ต้องไม่เกิน {max} ตัวอักษร', 'Must be at most {max} characters', 25),
            $this->row('event_detail', 'duplicate_warning', 'textarea', 'แจ้งเตือนอีเมลซ้ำ', 'อีเมลนี้เคยลงทะเบียนแล้ว หากลงเพิ่มจะได้รับรหัสใหม่', 'This email is already registered. Registering again will issue a new code.', 26),
            $this->row('event_detail', 'quota_full_message', 'text', 'แจ้งเตือนโควตาเต็ม', 'โควตาของงานนี้เต็มแล้ว', 'This event is at capacity.', 27),
            $this->row('event_detail', 'registration_closed_message', 'text', 'แจ้งเตือนปิดรับสมัคร', 'ปิดรับสมัครแล้ว', 'Registration is closed.', 28),
            $this->row('event_detail', 'event_past_message', 'text', 'แจ้งเตือนงานผ่านไปแล้ว', 'งานนี้ผ่านไปแล้ว', 'This event has already ended.', 29),
            $this->row('event_detail', 'consent_required_message', 'text', 'แจ้งเตือนยังไม่ยินยอม', 'กรุณายินยอมก่อนส่งแบบฟอร์ม', 'Please give consent before submitting.', 30),
            $this->row('event_detail', 'invalid_message', 'text', 'แจ้งเตือนข้อมูลไม่ถูกต้อง', 'ข้อมูลไม่ถูกต้อง', 'Some details are invalid.', 31),
            $this->row('event_detail', 'additional_code_hint', 'textarea', 'ข้อความรหัสเพิ่ม', 'นี่คือการลงทะเบียนเพิ่ม รหัสด้านบนเป็นรหัสใหม่ เก็บรหัสนี้ไว้ แล้วแคปหน้าจอเพื่อแสดงตอนเข้างาน', 'This is an additional registration. The code above is a new code. Keep it and take a screenshot to show at the event.', 32),
            $this->row('event_detail', 'name_summary_label', 'text', 'ป้ายชื่อผู้จอง', 'ชื่อผู้จอง', 'Name', 33),
            $this->row('event_detail', 'event_summary_label', 'text', 'ป้ายชื่องาน', 'ชื่องาน', 'Event', 34),
            $this->row('event_detail', 'seats_summary_label', 'text', 'ป้ายจำนวนที่นั่ง', 'จำนวนที่นั่ง', 'Seats', 35),
            $this->row('event_detail', 'seat_option_label', 'text', 'ข้อความจำนวนที่นั่ง', '{count} ที่นั่ง', '{count} seats', 36),
            $this->row('event_detail', 'close_window_label', 'text', 'ปุ่มปิดหน้าต่าง', 'ปิดหน้าต่าง', 'Close window', 37),
            $this->row('event_detail', 'seats_decrease_label', 'text', 'ปุ่มลดที่นั่ง', 'ลดจำนวนที่นั่ง', 'Decrease seats', 38),
            $this->row('event_detail', 'seats_increase_label', 'text', 'ปุ่มเพิ่มที่นั่ง', 'เพิ่มจำนวนที่นั่ง', 'Increase seats', 39),

            $this->row('contact', 'banner_title', 'text', 'หัวข้อแบนเนอร์', 'ติดต่อเรา', 'Contact Us', 1),
            $this->row('contact', 'banner_subtitle', 'textarea', 'ข้อความรองแบนเนอร์', "หากคุณมีคำถามหรือต้องการสอบถามข้อมูลเพิ่มเติม\nสามารถติดต่อเราได้ทางช่องทางด้านล่างนี้", "If you have any questions or need more information,\nplease feel free to reach out to us via the channels below.", 2),
            $this->row('contact', 'address_label', 'text', 'ป้ายที่อยู่', 'ที่อยู่', 'Address', 3),
            $this->row('contact', 'address', 'textarea', 'ที่อยู่', 'ศูนย์หนังสือจุฬาฯ ชั้น 17 อาคารวิทยกิตติ์, ถ. พญาไท แขวงวังใหม่ เขตปทุมวัน กรุงเทพมหานคร 10330', 'Chula Book Center, 17th Floor, Wittayakit Building, Phaya Thai Rd, Wang Mai, Pathum Wan, Bangkok 10330', 4),
            $this->row('contact', 'contact_label', 'text', 'ป้ายช่องทางติดต่อ', 'ช่องทางติดต่อ', 'Contact Info', 5),
            $this->row('contact', 'phone_label', 'text', 'ป้ายเบอร์โทรศัพท์', 'เบอร์โทรศัพท์', 'Phone', 6),
            $this->row('contact', 'phone', 'text', 'เบอร์โทรศัพท์', '02-123-4567', '02-123-4567', 7),
            $this->row('contact', 'email_label', 'text', 'ป้ายอีเมล', 'อีเมล', 'Email', 8),
            $this->row('contact', 'email', 'text', 'อีเมล', 'contact@vibecheek.com', 'contact@vibecheek.com', 9),
            $this->row('contact', 'hours_label', 'text', 'ป้ายเวลาทำการ', 'เวลาทำการ', 'Opening Hours', 10),
            $this->row('contact', 'hours', 'text', 'เวลาทำการ', '09:30 - 18:30 น.', '09:30 - 18:30', 11),
            $this->row('contact', 'map_label', 'text', 'ป้ายแผนที่', 'แผนที่', 'Map', 12),
            $this->row('contact', 'map_embed_url', 'url', 'ลิงก์ฝังแผนที่', 'https://www.google.com/maps/search/?api=1&query=Chula+Book+Center,+Wittayakit+Building,+Phaya+Thai+Rd,+Wang+Mai,+Pathum+Wan,+Bangkok+10330', 'https://www.google.com/maps/search/?api=1&query=Chula+Book+Center,+Wittayakit+Building,+Phaya+Thai+Rd,+Wang+Mai,+Pathum+Wan,+Bangkok+10330', 13),
            $this->row('contact', 'social_label', 'text', 'ป้ายติดตามเรา', 'ติดตามเรา', 'Follow Us', 14),
            $this->row('contact', 'facebook', 'url', 'Facebook', 'https://www.facebook.com', 'https://www.facebook.com', 15),
            $this->row('contact', 'instagram', 'url', 'Instagram', 'https://www.instagram.com', 'https://www.instagram.com', 16),
            $this->row('contact', 'line', 'url', 'LINE', 'https://line.me', 'https://line.me', 17),

            $this->row('footer', 'logo', 'image', 'โลโก้', '/images/vibecheck-logo.png', null, 1),
            $this->row('footer', 'description', 'textarea', 'คำอธิบายท้ายหน้า', "รวมคอนเสิร์ตฟรี\nที่เปิดให้ลงทะเบียน\nจองที่นั่งก่อนโควตาเต็ม", "Free concerts you can register for.\nReserve a seat before the quota fills.", 2),
            $this->row('footer', 'address', 'text', 'ที่อยู่', 'ศูนย์หนังสือจุฬาฯ ชั้น 17 อาคารวิทยกิตติ์, ถ. พญาไท แขวงวังใหม่ เขตปทุมวัน กรุงเทพมหานคร 10330', 'Chula Book Center, 17th Floor, Wittayakit Building, Phaya Thai Rd, Wang Mai, Pathum Wan, Bangkok 10330', 3),
            $this->row('footer', 'email', 'text', 'อีเมล', 'contact@vibecheek.com', 'contact@vibecheek.com', 4),
            $this->row('footer', 'phone', 'text', 'โทรศัพท์', '02-123-4567', '02-123-4567', 5),
            $this->row('footer', 'facebook', 'url', 'Facebook', 'https://www.facebook.com', null, 6),
            $this->row('footer', 'instagram', 'url', 'Instagram', 'https://www.instagram.com', null, 7),
            $this->row('footer', 'line', 'url', 'LINE', 'https://line.me', null, 8),
            $this->row('footer', 'copyright', 'text', 'ลิขสิทธิ์', '© 2026 VibeCheck สงวนลิขสิทธิ์', '© 2026 VibeCheck. All rights reserved.', 9),
        ];
    }

    /**
     * @return array{page: string, key: string, type: string, label: string, value_th: string, value_en: ?string, sort_order: int}
     */
    private function row(
        string $page,
        string $key,
        string $type,
        string $label,
        string $valueTh,
        ?string $valueEn,
        int $sortOrder,
    ): array {
        return [
            'page' => $page,
            'key' => $key,
            'type' => $type,
            'label' => $label,
            'value_th' => $valueTh,
            'value_en' => $valueEn,
            'sort_order' => $sortOrder,
        ];
    }
}
