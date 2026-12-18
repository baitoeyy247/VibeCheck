<?php

namespace Database\Factories;

use App\Enums\EventStatus;
use App\Models\Event;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Event>
 */
class EventFactory extends Factory
{
    protected $model = Event::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $start = now()->addDays(14)->setTime(19, 0);

        return [
            'slug' => Str::slug(fake()->unique()->words(3, true)),
            'title_th' => 'คอนเสิร์ตทดสอบ',
            'title_en' => null,
            'excerpt_th' => 'คำโปรยภาษาไทย',
            'excerpt_en' => null,
            'description_th' => 'รายละเอียดภาษาไทย',
            'description_en' => null,
            'cover_image' => null,
            'start_at' => $start,
            'end_at' => $start->copy()->addHours(3),
            'location_th' => 'กรุงเทพฯ',
            'location_en' => null,
            'map_url' => null,
            'capacity' => 2,
            'registration_close_at' => $start->copy()->subDay(),
            'status' => EventStatus::Published,
            'is_featured' => false,
        ];
    }
}
