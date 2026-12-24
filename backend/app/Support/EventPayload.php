<?php

namespace App\Support;

use App\Enums\EventStatus;
use App\Models\Event;

class EventPayload
{
    /**
     * @return array<string, mixed>
     */
    public static function public(Event $event, string $locale): array
    {
        $registered = self::registeredCount($event);
        $phase = $event->phase(now(), $registered);

        return [
            'id' => $event->id,
            'slug' => $event->slug,
            'title' => $event->localized('title', $locale),
            'title_th' => $event->title_th,
            'title_en' => $event->title_en,
            'excerpt' => $event->localized('excerpt', $locale),
            'excerpt_th' => $event->excerpt_th,
            'excerpt_en' => $event->excerpt_en,
            'description' => $event->localized('description', $locale),
            'description_th' => $event->description_th,
            'description_en' => $event->description_en,
            'cover_image' => $event->cover_image,
            'start_at' => $event->start_at?->toIso8601String(),
            'end_at' => $event->end_at?->toIso8601String(),
            'location' => $event->localized('location', $locale),
            'location_th' => $event->location_th,
            'location_en' => $event->location_en,
            'map_url' => $event->map_url,
            'capacity' => $event->capacity,
            'registered_count' => $registered,
            'seats_remaining' => max(0, $event->capacity - $registered),
            'registration_close_at' => $event->registration_close_at?->toIso8601String(),
            'status' => $event->status->value,
            'phase' => $phase,
            'can_register' => $phase === 'upcoming',
            'is_featured' => $event->is_featured,
            'categories' => self::categories($event),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function admin(Event $event): array
    {
        $registered = self::registeredCount($event);

        return [
            'id' => $event->id,
            'slug' => $event->slug,
            'title_th' => $event->title_th,
            'title_en' => $event->title_en,
            'excerpt_th' => $event->excerpt_th,
            'excerpt_en' => $event->excerpt_en,
            'description_th' => $event->description_th,
            'description_en' => $event->description_en,
            'cover_image' => $event->cover_image,
            'start_at' => $event->start_at?->toIso8601String(),
            'end_at' => $event->end_at?->toIso8601String(),
            'location_th' => $event->location_th,
            'location_en' => $event->location_en,
            'map_url' => $event->map_url,
            'capacity' => $event->capacity,
            'registered_count' => $registered,
            'seats_remaining' => max(0, $event->capacity - $registered),
            'registration_close_at' => $event->registration_close_at?->toIso8601String(),
            'status' => $event->status->value,
            'phase' => $event->phase(now(), $registered),
            'can_register' => $event->status === EventStatus::Published
                && $event->phase(now(), $registered) === 'upcoming',
            'is_featured' => $event->is_featured,
            'categories' => self::categories($event),
            'category_ids' => self::categoryIds($event),
        ];
    }

    /**
     * @return list<array{id: int, name: string, slug: string}>
     */
    private static function categories(Event $event): array
    {
        if (! $event->relationLoaded('categories')) {
            $event->load('categories');
        }

        return $event->categories
            ->map(fn ($category) => [
                'id' => $category->id,
                'name' => $category->name,
                'slug' => $category->slug,
            ])
            ->values()
            ->all();
    }

    /**
     * @return list<int>
     */
    private static function categoryIds(Event $event): array
    {
        if (! $event->relationLoaded('categories')) {
            $event->load('categories');
        }

        return $event->categories->pluck('id')->map(fn ($id) => (int) $id)->values()->all();
    }

    private static function registeredCount(Event $event): int
    {
        return $event->bookedSeats();
    }
}
