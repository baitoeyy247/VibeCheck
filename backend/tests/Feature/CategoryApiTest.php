<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Event;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CategoryApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_can_list_categories_and_events_include_them(): void
    {
        $concert = Category::query()->create(['name' => 'คอนเสิร์ต', 'slug' => 'concert']);
        $live = Category::query()->create(['name' => 'ดนตรีสด', 'slug' => 'live']);
        $event = Event::factory()->create(['slug' => 'river-show']);
        $event->categories()->sync([$concert->id, $live->id]);

        $this->getJson('/api/categories')
            ->assertOk()
            ->assertJsonCount(2, 'categories')
            ->assertJsonPath('categories.0.slug', 'concert');

        $this->getJson('/api/events?locale=th')
            ->assertOk()
            ->assertJsonPath('events.0.slug', 'river-show')
            ->assertJsonCount(2, 'events.0.categories')
            ->assertJsonPath('events.0.categories.0.slug', 'concert')
            ->assertJsonPath('events.0.categories.1.slug', 'live');
    }

    public function test_admin_can_crud_categories_and_sync_them_on_events(): void
    {
        $admin = User::factory()->create();
        $this->actingAs($admin, 'sanctum');

        $created = $this->postJson('/api/categories', [
            'name' => 'เวิร์กชอป',
            'slug' => 'workshop',
        ]);

        $created->assertCreated()
            ->assertJsonPath('category.slug', 'workshop');

        $workshopId = $created->json('category.id');

        $this->patchJson('/api/categories/'.$workshopId, [
            'name' => 'เวิร์กช็อป',
        ])->assertOk()->assertJsonPath('category.name', 'เวิร์กช็อป');

        $live = Category::query()->create(['name' => 'ดนตรีสด', 'slug' => 'live']);

        $event = $this->postJson('/api/admin/events', $this->eventPayload([
            'category_ids' => [$workshopId, $live->id],
        ]));

        $event->assertCreated()
            ->assertJsonCount(2, 'event.categories')
            ->assertJsonPath('event.category_ids', [$workshopId, $live->id]);

        $eventId = $event->json('event.id');

        $this->putJson('/api/admin/events/'.$eventId, $this->eventPayload([
            'category_ids' => [$live->id],
        ]))->assertOk()
            ->assertJsonCount(1, 'event.categories')
            ->assertJsonPath('event.category_ids', [$live->id]);

        $this->putJson('/api/admin/events/'.$eventId, $this->eventPayload([
            'is_featured' => true,
        ]))->assertOk()
            ->assertJsonPath('event.category_ids', [$live->id]);

        $this->deleteJson('/api/categories/'.$workshopId)->assertNoContent();
        $this->assertDatabaseMissing('categories', ['id' => $workshopId]);
        $this->assertDatabaseMissing('category_event', ['category_id' => $workshopId]);
    }

    public function test_category_writes_require_admin_auth(): void
    {
        $this->postJson('/api/categories', [
            'name' => 'ชุมชน',
            'slug' => 'community',
        ])->assertUnauthorized();
    }

    /**
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function eventPayload(array $overrides = []): array
    {
        return array_merge([
            'slug' => 'sample-show',
            'title_th' => 'คอนเสิร์ตตัวอย่าง',
            'title_en' => 'Sample show',
            'excerpt_th' => 'คำโปรย',
            'excerpt_en' => 'Excerpt',
            'description_th' => 'รายละเอียด',
            'description_en' => 'Details',
            'cover_image' => null,
            'start_at' => now()->addDays(10)->toIso8601String(),
            'end_at' => now()->addDays(10)->addHours(3)->toIso8601String(),
            'location_th' => 'กรุงเทพฯ',
            'location_en' => 'Bangkok',
            'map_url' => 'https://www.google.com/maps/search/?api=1&query=Bangkok',
            'capacity' => 20,
            'registration_close_at' => now()->addDays(9)->toIso8601String(),
            'status' => 'published',
            'is_featured' => false,
        ], $overrides);
    }
}
