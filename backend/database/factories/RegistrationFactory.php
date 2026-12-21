<?php

namespace Database\Factories;

use App\Models\Event;
use App\Models\Registration;
use App\Support\RegistrationCode;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Registration>
 */
class RegistrationFactory extends Factory
{
    protected $model = Registration::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'event_id' => Event::factory(),
            'code' => RegistrationCode::make(),
            'first_name' => 'สมชาย',
            'last_name' => 'ใจดี',
            'email' => fake()->unique()->safeEmail(),
            'phone' => '0812345678',
            'company' => null,
            'locale' => 'th',
            'seats' => 1,
        ];
    }
}
