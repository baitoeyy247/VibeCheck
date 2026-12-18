<?php

namespace App\Models;

use App\Enums\EventStatus;
use Carbon\CarbonInterface;
use Database\Factories\EventFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'slug',
    'title_th',
    'title_en',
    'excerpt_th',
    'excerpt_en',
    'description_th',
    'description_en',
    'cover_image',
    'start_at',
    'end_at',
    'location_th',
    'location_en',
    'map_url',
    'capacity',
    'registration_close_at',
    'status',
    'is_featured',
])]
class Event extends Model
{
    /** @use HasFactory<EventFactory> */
    use HasFactory;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'start_at' => 'datetime',
            'end_at' => 'datetime',
            'registration_close_at' => 'datetime',
            'capacity' => 'integer',
            'is_featured' => 'boolean',
            'status' => EventStatus::class,
        ];
    }

    /**
     * @return HasMany<Registration, $this>
     */
    public function registrations(): HasMany
    {
        return $this->hasMany(Registration::class);
    }

    public function localized(string $field, string $locale): string
    {
        $thai = (string) $this->getAttribute($field.'_th');
        $english = $this->getAttribute($field.'_en');

        if ($locale === 'en' && filled($english)) {
            return (string) $english;
        }

        return $thai;
    }

    public function phase(CarbonInterface $now, int $registered): string
    {
        if ($now->greaterThanOrEqualTo($this->end_at)) {
            return 'past';
        }

        if ($registered >= $this->capacity) {
            return 'full';
        }

        if ($now->greaterThan($this->registration_close_at)) {
            return 'closed';
        }

        return 'upcoming';
    }
}
