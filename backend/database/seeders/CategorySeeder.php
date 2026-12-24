<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Event;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            ['name' => 'ดนตรีสด', 'slug' => 'live'],
            ['name' => 'คอนเสิร์ต', 'slug' => 'concert'],
            ['name' => 'เวิร์กชอป', 'slug' => 'workshop'],
            ['name' => 'อีเวนต์ชุมชน', 'slug' => 'community'],
        ];

        foreach ($categories as $category) {
            Category::query()->updateOrCreate(['slug' => $category['slug']], $category);
        }

        $ids = Category::query()->pluck('id', 'slug');

        foreach ($this->eventCategories() as $slug => $categorySlugs) {
            $event = Event::query()->where('slug', $slug)->first();

            if ($event === null) {
                continue;
            }

            $event->categories()->sync(
                collect($categorySlugs)
                    ->map(fn (string $categorySlug) => $ids[$categorySlug] ?? null)
                    ->filter()
                    ->values()
                    ->all(),
            );
        }
    }

    /**
     * @return array<string, list<string>>
     */
    private function eventCategories(): array
    {
        return [
            'lights-on-the-chao-phraya' => ['concert', 'live'],
            'siam-evening-jazz' => ['live'],
            'lumphini-indie-session' => ['live'],
            'chula-campus-live' => ['concert'],
            'chiang-mai-acoustic-night' => ['live'],
            'banglamphu-story-songs' => ['live'],
            'thai-pop-tribute' => ['concert'],
            'october-river-fest' => ['concert'],
            'central-korat-countdown' => ['concert'],
            'amazing-thailand-countdown' => ['concert'],
            'riverside-songwriting-lab' => ['workshop'],
        ];
    }
}
