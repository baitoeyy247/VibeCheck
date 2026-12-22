<?php

namespace App\Mail;

use App\Models\Registration;
use Carbon\CarbonInterface;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class RegistrationConfirmationMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public function __construct(
        public Registration $registration,
        public bool $duplicateEmail = false,
    ) {}

    public function envelope(): Envelope
    {
        $locale = $this->localeCode();
        $title = $this->eventTitle($locale);

        return new Envelope(
            subject: $locale === 'en'
                ? "Registration confirmed for {$title} - VibeCheck"
                : "ยืนยันการลงทะเบียนเข้างาน {$title} - VibeCheck",
        );
    }

    public function content(): Content
    {
        $locale = $this->localeCode();
        $event = $this->registration->event;

        return new Content(
            view: 'mail.registration-confirmation',
            text: 'mail.registration-confirmation-text',
            with: [
                'locale' => $locale,
                'copy' => $this->copy($locale),
                'registrantName' => trim($this->registration->first_name.' '.$this->registration->last_name),
                'eventTitle' => $this->eventTitle($locale),
                'eventWhen' => $this->formatWhen($event->start_at, $event->end_at, $locale),
                'eventLocation' => $event->localized('location', $locale),
                'entryCode' => $this->registration->code,
                'seats' => $this->registration->seats,
                'duplicateEmail' => $this->duplicateEmail,
            ],
        );
    }

    private function localeCode(): string
    {
        return $this->registration->locale === 'en' ? 'en' : 'th';
    }

    private function eventTitle(string $locale): string
    {
        return $this->registration->event->localized('title', $locale);
    }

    /**
     * @return array<string, string>
     */
    private function copy(string $locale): array
    {
        if ($locale === 'en') {
            return [
                'preheader' => 'Your VibeCheck entry code is ready.',
                'heading' => 'Registration confirmed',
                'intro' => 'Your seat is reserved. Show this entry code when you arrive.',
                'name' => 'Registrant',
                'event' => 'Event',
                'when' => 'Date and time',
                'location' => 'Location',
                'code' => 'Entry code',
                'seats' => 'Seats booked',
                'duplicate' => 'This email already registered for this event. The code below is a new entry code, separate from the previous one.',
                'hint' => 'Keep this code and take a screenshot to show at the event.',
                'footer' => 'This message was sent by VibeCheck after a successful registration.',
            ];
        }

        return [
            'preheader' => 'รหัสเข้างาน VibeCheck ของคุณพร้อมแล้ว',
            'heading' => 'ยืนยันการลงทะเบียน',
            'intro' => 'จองที่นั่งเรียบร้อยแล้ว กรุณาแสดงรหัสเข้างานนี้เมื่อถึงสถานที่',
            'name' => 'ชื่อผู้ลงทะเบียน',
            'event' => 'ชื่องาน',
            'when' => 'วัน-เวลา',
            'location' => 'สถานที่',
            'code' => 'รหัสเข้างาน',
            'seats' => 'จำนวนที่นั่งที่จอง',
            'duplicate' => 'อีเมลนี้เคยลงทะเบียนงานนี้แล้ว รหัสด้านล่างเป็นรหัสเข้างานใหม่ แยกจากรหัสเดิม',
            'hint' => 'เก็บรหัสนี้ไว้ แล้วแคปหน้าจอเพื่อแสดงตอนเข้างาน',
            'footer' => 'อีเมลนี้ส่งจาก VibeCheck หลังจากลงทะเบียนสำเร็จ',
        ];
    }

    private function formatWhen(?CarbonInterface $start, ?CarbonInterface $end, string $locale): string
    {
        if ($start === null) {
            return '';
        }

        $start = $start->timezone('Asia/Bangkok');
        $end = $end?->timezone('Asia/Bangkok');

        if ($locale === 'en') {
            $date = $start->format('M j, Y');
            $time = $start->format('g:i A');
            if ($end !== null) {
                $time .= '–'.$end->format('g:i A');
            }

            return $date.' · '.$time;
        }

        $months = ['', 'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
        $date = $start->day.' '.$months[(int) $start->month].' '.($start->year + 543);
        $time = $start->format('H:i');
        if ($end !== null) {
            $time .= '–'.$end->format('H:i');
        }

        return $date.' · '.$time;
    }
}
