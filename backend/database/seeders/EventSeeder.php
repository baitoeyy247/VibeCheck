<?php

namespace Database\Seeders;

use App\Models\Event;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class EventSeeder extends Seeder
{
    public function run(): void
    {
        foreach ($this->events() as $event) {
            Event::query()->updateOrCreate(['slug' => $event['slug']], $event);
        }

        $this->fillQuota('thai-pop-tribute');
        $this->seedSamples('lights-on-the-chao-phraya', [
            ['สมชาย', 'ใจดี', 'somchai@example.com', '0812345678', 'จุฬาลงกรณ์มหาวิทยาลัย', 'th', 'VC-S00001'],
            ['มานี', 'รักดนตรี', 'manee@example.com', '0898765432', null, 'th', 'VC-S00002'],
            ['Alex', 'River', 'alex.river@example.com', '0861112233', 'Open Stage', 'en', 'VC-S00003'],
        ]);
        $this->seedSamples('october-river-fest', [
            ['ปิยะ', 'ริมน้ำ', 'piya@example.com', '0823344556', null, 'th', 'VC-P00001'],
            ['Nicha', 'Thong', 'nicha@example.com', '0834455667', null, 'en', 'VC-P00002'],
        ]);
    }

    private function fillQuota(string $slug): void
    {
        $event = Event::query()->where('slug', $slug)->firstOrFail();

        if ($event->registrations()->exists()) {
            return;
        }

        $now = now();
        $rows = [];

        for ($i = 1; $i <= $event->capacity; $i++) {
            $rows[] = [
                'event_id' => $event->id,
                'code' => sprintf('VC-%06d', $i),
                'first_name' => 'ผู้ลงทะเบียน',
                'last_name' => (string) $i,
                'email' => "tribute-{$i}@example.com",
                'phone' => sprintf('08%08d', $i),
                'company' => null,
                'locale' => $i % 2 === 0 ? 'en' : 'th',
                'seats' => 1,
                'created_at' => $now,
            ];

            if (count($rows) === 200) {
                DB::table('registrations')->insert($rows);
                $rows = [];
            }
        }

        if ($rows !== []) {
            DB::table('registrations')->insert($rows);
        }
    }

    /**
     * @param  list<array{0: string, 1: string, 2: string, 3: string, 4: ?string, 5: string, 6: string}>  $people
     */
    private function seedSamples(string $slug, array $people): void
    {
        $event = Event::query()->where('slug', $slug)->firstOrFail();

        if ($event->registrations()->exists()) {
            return;
        }

        $now = now();

        DB::table('registrations')->insert(array_map(fn (array $person) => [
            'event_id' => $event->id,
            'first_name' => $person[0],
            'last_name' => $person[1],
            'email' => $person[2],
            'phone' => $person[3],
            'company' => $person[4],
            'locale' => $person[5],
            'code' => $person[6],
            'seats' => 1,
            'created_at' => $now,
        ], $people));
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function events(): array
    {
        $cover = fn (string $photoId) => "https://images.unsplash.com/{$photoId}?auto=format&fit=crop&w=1600&q=80";
        $map = fn (string $query) => 'https://www.google.com/maps/search/?api=1&query='.rawurlencode($query);

        return [
            [
                'slug' => 'lights-on-the-chao-phraya',
                'title_th' => 'แสงไฟริมเจ้าพระยา',
                'title_en' => 'Lights on the Chao Phraya',
                'excerpt_th' => 'คอนเสิร์ตส่งท้ายปีริมแม่น้ำ วงอินดี้และนักร้องรับเชิญ เข้าฟรี',
                'excerpt_en' => 'A year-end riverside concert with indie bands and guest vocalists. Free entry.',
                'description_th' => '<p>คอนเสิร์ตส่งท้ายปีบนลานริมแม่น้ำเจ้าพระยา มีวงอินดี้และนักร้องรับเชิญสลับขึ้นเวที <strong>ชมฟรี</strong> แต่ต้องลงทะเบียนเพื่อรับที่นั่ง</p>',
                'description_en' => '<p>A year-end concert on the Chao Phraya riverside lawn, with indie bands and guest vocalists. <strong>Entry is free</strong>, and a seat requires registration.</p>',
                'cover_image' => $cover('photo-1470229722913-7c0e2dbbafd3'),
                'start_at' => '2026-12-31 19:00:00',
                'end_at' => '2026-12-31 22:00:00',
                'location_th' => 'ลานริเวอร์พาร์ค ไอคอนสยาม กรุงเทพฯ',
                'location_en' => 'River Park, ICONSIAM, Bangkok',
                'map_url' => $map('ICONSIAM Bangkok'),
                'capacity' => 500,
                'registration_close_at' => '2026-12-30 18:00:00',
                'status' => 'published',
                'is_featured' => true,
            ],
            [
                'slug' => 'siam-evening-jazz',
                'title_th' => 'แจ๊สเย็นสยาม',
                'title_en' => 'Siam Evening Jazz',
                'excerpt_th' => 'วงแจ๊สชุดเล็กในหอศิลปวัฒนธรรม บรรยากาศใกล้ชิดและที่นั่งยังว่าง',
                'excerpt_en' => 'A small jazz ensemble at the art centre, with an intimate room and seats still open.',
                'description_th' => 'วงแจ๊สชุดเล็กเล่นเพลงมาตรฐานและงานประพันธ์ใหม่ในหอศิลปวัฒนธรรมแห่งกรุงเทพมหานคร เหมาะกับคนที่อยากฟังดนตรีแบบใกล้ชิด',
                'description_en' => 'A small jazz ensemble plays standards and new pieces at the Bangkok Art and Culture Centre, for anyone who wants music up close.',
                'cover_image' => $cover('photo-1470225620780-dba8ba36b745'),
                'start_at' => '2027-01-17 17:30:00',
                'end_at' => '2027-01-17 20:00:00',
                'location_th' => 'หอศิลปวัฒนธรรมแห่งกรุงเทพมหานคร',
                'location_en' => 'Bangkok Art and Culture Centre',
                'map_url' => $map('Bangkok Art and Culture Centre'),
                'capacity' => 120,
                'registration_close_at' => '2027-01-16 23:59:00',
                'status' => 'published',
                'is_featured' => false,
            ],
            [
                'slug' => 'lumphini-indie-session',
                'title_th' => 'อินดี้สวนลุม',
                'title_en' => 'Lumphini Indie Session',
                'excerpt_th' => 'เวทีเปิดยามบ่ายสำหรับวงอินดี้หน้าใหม่ บนสนามหญ้าสวนลุมพินี',
                'excerpt_en' => 'A late-afternoon open stage for new indie bands on the Lumphini lawn.',
                'description_th' => 'เวทีเปิดในสวนลุมพินีสำหรับวงอินดี้หน้าใหม่ บรรยากาศบ่ายแก่ ๆ มีที่นั่งบนสนามหญ้า',
                'description_en' => 'An open-air stage in Lumphini Park for new indie bands, late in the afternoon, with lawn seating.',
                'cover_image' => $cover('photo-1464375117522-1311d6a5b81f'),
                'start_at' => '2027-01-24 16:00:00',
                'end_at' => '2027-01-24 19:00:00',
                'location_th' => 'ลานกลาง สวนลุมพินี กรุงเทพฯ',
                'location_en' => 'Central Lawn, Lumphini Park, Bangkok',
                'map_url' => $map('Lumphini Park Bangkok'),
                'capacity' => 300,
                'registration_close_at' => '2027-01-23 23:59:00',
                'status' => 'published',
                'is_featured' => false,
            ],
            [
                'slug' => 'chula-campus-live',
                'title_th' => 'ไลฟ์ในรั้วจุฬา',
                'title_en' => 'Chula Campus Live',
                'excerpt_th' => 'วงนักศึกษาหลายคณะสลับขึ้นหอประชุม เพลงป็อปและอัลเทอร์เนทีฟ',
                'excerpt_en' => 'Student bands from across campus trade pop and alternative sets in the auditorium.',
                'description_th' => 'นักศึกษารวมวงจากหลายคณะขึ้นแสดงในหอประชุมจุฬา เพลงป็อปและอัลเทอร์เนทีฟสลับกันตลอดค่ำ',
                'description_en' => 'Student bands from across campus share the Chulalongkorn auditorium for an evening of pop and alternative sets.',
                'cover_image' => $cover('photo-1501612780327-45045538702b'),
                'start_at' => '2027-02-07 18:00:00',
                'end_at' => '2027-02-07 21:30:00',
                'location_th' => 'หอประชุมจุฬาลงกรณ์มหาวิทยาลัย กรุงเทพฯ',
                'location_en' => 'Chulalongkorn University Auditorium, Bangkok',
                'map_url' => $map('Chulalongkorn University Auditorium'),
                'capacity' => 400,
                'registration_close_at' => '2027-02-06 23:59:00',
                'status' => 'published',
                'is_featured' => false,
            ],
            [
                'slug' => 'chiang-mai-acoustic-night',
                'title_th' => 'อะคูสติกเชียงใหม่',
                'title_en' => 'Chiang Mai Acoustic Night',
                'excerpt_th' => 'กีตาร์และเสียงร้องจากเชียงใหม่ในห้องเล็กย่านนิมมาน',
                'excerpt_en' => 'Guitars and voices from Chiang Mai in a small Nimman room.',
                'description_th' => 'นักร้องนักกีตาร์จากเชียงใหม่เล่นเพลงอะคูสติกในย่านนิมมาน ที่นั่งจำกัดและบรรยากาศเป็นวงเล็ก',
                'description_en' => 'Chiang Mai singers and guitarists play an acoustic set in Nimman. Seats are limited and the room stays small.',
                'cover_image' => $cover('photo-1511671782779-c97d3d27a1d4'),
                'start_at' => '2027-02-14 19:00:00',
                'end_at' => '2027-02-14 21:00:00',
                'location_th' => 'วันนิมมาน เชียงใหม่',
                'location_en' => 'One Nimman, Chiang Mai',
                'map_url' => $map('One Nimman Chiang Mai'),
                'capacity' => 150,
                'registration_close_at' => '2027-02-13 23:59:00',
                'status' => 'published',
                'is_featured' => false,
            ],
            [
                'slug' => 'banglamphu-story-songs',
                'title_th' => 'เพลงเล่าเรื่องบางลำพู',
                'title_en' => 'Banglamphu Story Songs',
                'excerpt_th' => 'ลูกทุ่งและเพลงเล่าเรื่องบนถนนพระอาทิตย์ช่วงหัวค่ำ',
                'excerpt_en' => 'Luk thung and story songs on Phra Athit Road in the early evening.',
                'description_th' => 'เพลงลูกทุ่งและเพลงเล่าเรื่องจากศิลปินย่านบางลำพู จัดบนถนนพระอาทิตย์ช่วงหัวค่ำ',
                'description_en' => 'Luk thung and story songs from Banglamphu artists, staged on Phra Athit Road in the early evening.',
                'cover_image' => $cover('photo-1493225457124-a3eb161ffa5f'),
                'start_at' => '2027-02-28 18:30:00',
                'end_at' => '2027-02-28 21:00:00',
                'location_th' => 'ถนนพระอาทิตย์ เขตพระนคร กรุงเทพฯ',
                'location_en' => 'Phra Athit Road, Phra Nakhon, Bangkok',
                'map_url' => $map('Phra Athit Road Bangkok'),
                'capacity' => 80,
                'registration_close_at' => '2027-02-27 23:59:00',
                'status' => 'published',
                'is_featured' => false,
            ],
            [
                'slug' => 'thai-pop-tribute',
                'title_th' => 'ทริบิวต์ป็อปไทย',
                'title_en' => 'Thai Pop Tribute',
                'excerpt_th' => 'วงทริบิวต์เพลงป็อปไทยยุค 2000s ที่ธันเดอร์โดม โควตาเต็มแล้ว',
                'excerpt_en' => 'A 2000s Thai pop tribute at Thunder Dome. The quota is already full.',
                'description_th' => 'วงทริบิวต์เล่นเพลงป็อปไทยยุค 2000s ที่ธันเดอร์โดม โควตาเต็มแล้วจึงปิดรับลงทะเบียน',
                'description_en' => 'A tribute band plays 2000s Thai pop at Thunder Dome. The quota is full, so registration is closed.',
                'cover_image' => $cover('photo-1429962714451-bb934ecdc4ec'),
                'start_at' => '2027-03-07 19:00:00',
                'end_at' => '2027-03-07 22:00:00',
                'location_th' => 'ธันเดอร์โดม เมืองทองธานี นนทบุรี',
                'location_en' => 'Thunder Dome, Muang Thong Thani, Nonthaburi',
                'map_url' => $map('Thunder Dome Muang Thong Thani'),
                'capacity' => 40,
                'registration_close_at' => '2027-03-06 18:00:00',
                'status' => 'published',
                'is_featured' => false,
            ],
            [
                'slug' => 'october-river-fest',
                'title_th' => 'เทศกาลเสียงแม่น้ำตุลา',
                'title_en' => 'October River Fest',
                'excerpt_th' => 'เทศกาลดนตรีนอกสถานที่ริมแม่น้ำที่จัดไปแล้วเมื่อเดือนตุลาคม',
                'excerpt_en' => 'An outdoor riverside music festival that already took place in October.',
                'description_th' => 'เทศกาลดนตรีนอกสถานที่ริมแม่น้ำที่จัดไปแล้วในเดือนตุลาคม มีหลายเวทีย่อยและผู้ชมเต็มลาน',
                'description_en' => 'An outdoor riverside music festival that already took place in October, with several side stages and a full lawn.',
                'cover_image' => $cover('photo-1506157786151-b8491531f063'),
                'start_at' => '2026-10-18 17:00:00',
                'end_at' => '2026-10-18 21:00:00',
                'location_th' => 'เอเชียทีค เดอะ ริเวอร์ฟรอนต์ กรุงเทพฯ',
                'location_en' => 'Asiatique The Riverfront, Bangkok',
                'map_url' => $map('Asiatique The Riverfront Bangkok'),
                'capacity' => 600,
                'registration_close_at' => '2026-10-17 18:00:00',
                'status' => 'published',
                'is_featured' => false,
            ],
        ];
    }
}
