<?php

namespace App\Services;

use App\Enums\EventStatus;
use App\Exceptions\BusinessRuleException;
use App\Models\Event;
use App\Models\Registration;
use App\Support\RegistrationCode;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;

class EventRegistrationService
{
    /**
     * @param  array{first_name: string, last_name: string, email: string, phone: string, company: ?string, locale: string, seats: int}  $data
     */
    public function register(string $slug, array $data): Registration
    {
        return DB::transaction(function () use ($slug, $data) {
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

            return $this->createRegistration($event, $data);
        });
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

    private function registrationClosed(): never
    {
        throw new BusinessRuleException(
            'registration_closed',
            'ปิดรับลงทะเบียนแล้ว',
        );
    }
}
