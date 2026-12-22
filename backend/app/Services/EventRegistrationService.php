<?php

namespace App\Services;

use App\Enums\EventStatus;
use App\Exceptions\BusinessRuleException;
use App\Mail\RegistrationConfirmationMail;
use App\Models\Event;
use App\Models\Registration;
use App\Support\RegistrationCode;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class EventRegistrationService
{
    /**
     * @param  array{first_name: string, last_name: string, email: string, phone: string, company: ?string, locale: string, seats: int}  $data
     */
    public function register(string $slug, array $data): Registration
    {
        [$registration, $duplicateEmail] = DB::transaction(function () use ($slug, $data) {
            $event = Event::query()
                ->where('slug', $slug)
                ->withBookedSeats()
                ->lockForUpdate()
                ->first();

            if ($event === null || $event->status !== EventStatus::Published) {
                abort(404);
            }

            if (now()->greaterThanOrEqualTo($event->end_at)) {
                $this->registrationClosed();
            }

            $seats = $data['seats'];
            if ($event->bookedSeats() + $seats > $event->capacity) {
                throw new BusinessRuleException(
                    'quota_full',
                    'โควตาของงานนี้เต็มแล้ว',
                );
            }

            if (now()->greaterThan($event->registration_close_at)) {
                $this->registrationClosed();
            }

            $duplicateEmail = $event->registrations()
                ->where('email', $data['email'])
                ->exists();

            return [$this->createRegistration($event, $data), $duplicateEmail];
        });

        $this->sendConfirmation($registration, $duplicateEmail);

        return $registration;
    }

    /**
     * @param  array{first_name: string, last_name: string, email: string, phone: string, company: ?string, locale: string, seats: int}  $data
     */
    private function createRegistration(Event $event, array $data): Registration
    {
        for ($attempt = 0; $attempt < 5; $attempt++) {
            try {
                return $event->registrations()->create([
                    'code' => RegistrationCode::make(),
                    'first_name' => $data['first_name'],
                    'last_name' => $data['last_name'],
                    'email' => $data['email'],
                    'phone' => $data['phone'],
                    'company' => $data['company'],
                    'locale' => $data['locale'],
                    'seats' => $data['seats'],
                ]);
            } catch (UniqueConstraintViolationException) {
                continue;
            }
        }

        throw new \RuntimeException('Could not allocate a registration code.');
    }

    private function sendConfirmation(Registration $registration, bool $duplicateEmail): void
    {
        try {
            $registration->loadMissing('event');

            Mail::to($registration->email)->queue(
                new RegistrationConfirmationMail($registration, $duplicateEmail),
            );
        } catch (\Throwable $exception) {
            Log::error('Registration confirmation email failed.', [
                'registration_id' => $registration->id,
                'event_id' => $registration->event_id,
                'email' => $registration->email,
                'code' => $registration->code,
                'message' => $exception->getMessage(),
            ]);
        }
    }

    private function registrationClosed(): never
    {
        throw new BusinessRuleException(
            'registration_closed',
            'ปิดรับลงทะเบียนแล้ว',
        );
    }
}
