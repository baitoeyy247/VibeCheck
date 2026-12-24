<?php

namespace Tests\Feature;

use App\Mail\RegistrationConfirmationMail;
use App\Models\Event;
use App\Models\Registration;
use App\Models\SiteContent;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ConcertApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_log_in_and_out_with_sanctum(): void
    {
        $user = User::factory()->create([
            'email' => 'admin@vibecheck.local',
            'password' => 'password',
        ]);

        $login = $this->postJson('/api/admin/login', [
            'email' => 'Admin@VibeCheck.local',
            'password' => 'password',
        ]);

        $login->assertOk()
            ->assertJsonPath('token_type', 'Bearer')
            ->assertJsonPath('user.email', $user->email);

        $token = $login->json('token');

        $this->withToken($token)->postJson('/api/admin/logout')->assertNoContent();
        $this->app['auth']->forgetGuards();
        $this->withToken($token)->getJson('/api/admin/events')->assertUnauthorized();
        $this->postJson('/api/admin/login', [
            'email' => 'admin@vibecheck.local',
            'password' => 'wrong-password',
        ])->assertUnprocessable();
    }

    public function test_public_content_falls_back_to_thai_and_admin_can_edit_values_only(): void
    {
        SiteContent::query()->create([
            'page' => 'footer',
            'key' => 'phone',
            'type' => 'text',
            'label' => 'โทรศัพท์',
            'value_th' => '02-123-4567',
            'value_en' => null,
            'sort_order' => 1,
        ]);

        $this->getJson('/api/contents?page=footer&locale=en')
            ->assertOk()
            ->assertJsonPath('contents.phone', '02-123-4567');

        $this->getJson('/api/contents?page=missing')->assertNotFound();

        $admin = User::factory()->create();
        $this->actingAs($admin, 'sanctum')
            ->putJson('/api/admin/contents/footer', [
                'items' => [
                    [
                        'key' => 'phone',
                        'type' => 'url',
                        'label' => 'changed',
                        'value_th' => '02-999-0000',
                        'value_en' => '02-999-0000',
                        'sort_order' => 9,
                    ],
                ],
            ])
            ->assertOk()
            ->assertJsonPath('items.0.value_th', '02-999-0000')
            ->assertJsonPath('items.0.type', 'text')
            ->assertJsonPath('items.0.label', 'โทรศัพท์')
            ->assertJsonPath('items.0.sort_order', 1)
            ->assertJsonPath('page', 'footer');

        $this->actingAs($admin, 'sanctum')
            ->putJson('/api/admin/contents/footer', [
                'items' => [
                    ['key' => 'new_key', 'value_th' => 'ใหม่', 'value_en' => null],
                ],
            ])
            ->assertUnprocessable();
    }

    public function test_home_content_can_be_saved_without_updating_hero_fields(): void
    {
        SiteContent::query()->create([
            'page' => 'home',
            'key' => 'hero_title',
            'type' => 'text',
            'label' => 'หัวข้อหลัก',
            'value_th' => 'หัวข้อเดิม',
            'value_en' => 'Old title',
            'sort_order' => 1,
        ]);
        SiteContent::query()->create([
            'page' => 'home',
            'key' => 'list_heading',
            'type' => 'text',
            'label' => 'หัวข้อรายการ',
            'value_th' => 'งานที่กำลังจะมาถึง',
            'value_en' => 'Upcoming events',
            'sort_order' => 2,
        ]);

        $admin = User::factory()->create();

        $this->actingAs($admin, 'sanctum')
            ->putJson('/api/admin/contents/home', [
                'items' => [
                    ['key' => 'list_heading', 'value_th' => 'งานรอบใหม่', 'value_en' => 'New shows'],
                    ['key' => 'hero_title', 'value_th' => '', 'value_en' => null],
                ],
            ])
            ->assertOk()
            ->assertJsonPath('items.1.value_th', 'งานรอบใหม่');

        $this->assertDatabaseHas('site_contents', [
            'page' => 'home',
            'key' => 'hero_title',
            'value_th' => 'หัวข้อเดิม',
            'value_en' => 'Old title',
        ]);
        $this->assertDatabaseHas('site_contents', [
            'page' => 'home',
            'key' => 'list_heading',
            'value_th' => 'งานรอบใหม่',
        ]);
    }

    public function test_home_upcoming_button_settings_can_be_read_and_saved(): void
    {
        SiteContent::query()->create([
            'page' => 'home',
            'key' => 'list_button_text',
            'type' => 'text',
            'label' => 'ข้อความปุ่ม',
            'value_th' => 'ดูอีเวนต์ทั้งหมด',
            'value_en' => 'View all events',
            'sort_order' => 1,
        ]);
        SiteContent::query()->create([
            'page' => 'home',
            'key' => 'list_button_link',
            'type' => 'text',
            'label' => 'ลิงก์ปุ่ม',
            'value_th' => '/events',
            'value_en' => '/events',
            'sort_order' => 2,
        ]);

        $this->getJson('/api/contents?page=home&locale=th')
            ->assertOk()
            ->assertJsonPath('contents.list_button_text', 'ดูอีเวนต์ทั้งหมด')
            ->assertJsonPath('contents.list_button_link', '/events');

        $this->getJson('/api/contents?page=home&locale=en')
            ->assertOk()
            ->assertJsonPath('contents.list_button_text', 'View all events')
            ->assertJsonPath('contents.list_button_link', '/events');

        $admin = User::factory()->create();

        $this->actingAs($admin, 'sanctum')
            ->putJson('/api/admin/contents/home', [
                'items' => [
                    ['key' => 'list_button_text', 'value_th' => 'ดูงานทั้งหมด', 'value_en' => 'See all shows'],
                    ['key' => 'list_button_link', 'value_th' => '/events', 'value_en' => 'https://example.com/events'],
                ],
            ])
            ->assertOk()
            ->assertJsonPath('items.0.value_th', 'ดูงานทั้งหมด')
            ->assertJsonPath('items.1.value_en', 'https://example.com/events');

        $this->getJson('/api/contents?page=home&locale=en')
            ->assertOk()
            ->assertJsonPath('contents.list_button_text', 'See all shows')
            ->assertJsonPath('contents.list_button_link', 'https://example.com/events');
    }

    public function test_registration_requires_consent(): void
    {
        Event::factory()->create([
            'slug' => 'consent-show',
            'capacity' => 5,
        ]);

        $this->postJson('/api/events/consent-show/registrations', [
            'first_name' => 'สมชาย',
            'last_name' => 'ใจดี',
            'email' => 'noconsent@example.com',
            'phone' => '0812345678',
            'locale' => 'th',
            'seats' => 1,
        ])->assertUnprocessable()
            ->assertJsonPath('code', 'consent_required');

        $this->postJson('/api/events/consent-show/registrations', [
            ...$this->person('falseconsent@example.com'),
            'consent' => false,
        ])->assertUnprocessable()
            ->assertJsonPath('code', 'consent_required');

        $this->assertSame(0, Registration::query()->whereIn('email', [
            'noconsent@example.com',
            'falseconsent@example.com',
        ])->count());

        $this->postJson('/api/events/consent-show/registrations', $this->person('withconsent@example.com'))
            ->assertCreated()
            ->assertJsonPath('registration.email', 'withconsent@example.com');
    }

    public function test_registration_enforces_quota_and_close(): void
    {
        $event = Event::factory()->create([
            'slug' => 'open-show',
            'capacity' => 1,
        ]);

        $this->postJson('/api/events/open-show/registrations', [
            'first_name' => 'สมชาย',
            'last_name' => 'ใจดี',
            'email' => 'Somchai@Example.com',
            'phone' => '+66 81-234-5678',
            'company' => '',
            'locale' => 'th',
            'seats' => 1,
            'consent' => true,
        ])->assertCreated()
            ->assertJsonPath('registration.email', 'somchai@example.com')
            ->assertJsonPath('registration.phone', '0812345678')
            ->assertJsonPath('registration.company', null)
            ->assertJsonPath('registration.seats', 1);

        $this->assertMatchesRegularExpression('/^VC-[A-Z2-9]{6}$/', (string) Registration::query()->value('code'));

        $this->postJson('/api/events/open-show/registrations', $this->person('other@example.com'))
            ->assertUnprocessable()
            ->assertJsonPath('code', 'quota_full');

        $closed = Event::factory()->create([
            'slug' => 'closed-show',
            'registration_close_at' => now()->subMinute(),
            'start_at' => now()->addDay(),
            'end_at' => now()->addDay()->addHours(2),
        ]);

        $this->postJson('/api/events/'.$closed->slug.'/registrations', $this->person('closed@example.com'))
            ->assertUnprocessable()
            ->assertJsonPath('code', 'registration_closed');

        $past = Event::factory()->create([
            'slug' => 'past-show',
            'start_at' => now()->subDays(2),
            'end_at' => now()->subDay(),
            'registration_close_at' => now()->subDays(3),
        ]);

        $this->postJson('/api/events/'.$past->slug.'/registrations', $this->person('past@example.com'))
            ->assertUnprocessable()
            ->assertJsonPath('code', 'registration_closed');

        $this->postJson('/api/events/missing-show/registrations', $this->person('none@example.com'))
            ->assertNotFound();
    }

    public function test_same_email_can_book_again_and_seats_reduce_the_remaining_count(): void
    {
        Event::factory()->create([
            'slug' => 'seat-show',
            'capacity' => 5,
        ]);

        $first = $this->postJson('/api/events/seat-show/registrations', $this->person('repeat@example.com', 2));
        $first->assertCreated()
            ->assertJsonPath('registration.email', 'repeat@example.com')
            ->assertJsonPath('registration.seats', 2);

        $second = $this->postJson('/api/events/seat-show/registrations', $this->person('repeat@example.com', 1));
        $second->assertCreated()
            ->assertJsonPath('registration.seats', 1);

        $this->assertNotSame($first->json('registration.code'), $second->json('registration.code'));
        $this->assertSame(2, Registration::query()->where('email', 'repeat@example.com')->count());

        $this->getJson('/api/events/seat-show')
            ->assertOk()
            ->assertJsonPath('event.registered_count', 3)
            ->assertJsonPath('event.seats_remaining', 2)
            ->assertJsonPath('event.phase', 'upcoming');

        $this->postJson('/api/events/seat-show/registrations', $this->person('repeat@example.com', 3))
            ->assertUnprocessable()
            ->assertJsonPath('code', 'quota_full');

        $this->assertSame(3, (int) Registration::query()->sum('seats'));

        $this->postJson('/api/events/seat-show/registrations', $this->person('other@example.com', 2))
            ->assertCreated()
            ->assertJsonPath('registration.seats', 2);

        $this->getJson('/api/events/seat-show')
            ->assertOk()
            ->assertJsonPath('event.registered_count', 5)
            ->assertJsonPath('event.seats_remaining', 0)
            ->assertJsonPath('event.phase', 'full');
    }

    public function test_registered_email_check_warns_without_blocking_another_registration(): void
    {
        Event::factory()->create([
            'slug' => 'repeat-show',
            'capacity' => 5,
        ]);

        $this->getJson('/api/events/repeat-show/registrations?email=repeat@example.com')
            ->assertOk()
            ->assertJsonPath('registered', false);

        $this->postJson('/api/events/repeat-show/registrations', $this->person('repeat@example.com'))
            ->assertCreated();

        $this->getJson('/api/events/repeat-show/registrations?email=Repeat@Example.com')
            ->assertOk()
            ->assertJsonPath('registered', true);

        $this->postJson('/api/events/repeat-show/registrations', $this->person('repeat@example.com'))
            ->assertCreated();

        $this->getJson('/api/events/repeat-show/registrations?email=not-an-email')
            ->assertUnprocessable()
            ->assertJsonPath('code', 'invalid');

        $this->getJson('/api/events/missing-show/registrations?email=repeat@example.com')
            ->assertNotFound();
    }

    public function test_registration_sends_a_confirmation_email_and_notes_a_repeat_booking(): void
    {
        Mail::fake();

        Event::factory()->create([
            'slug' => 'mail-show',
            'title_th' => 'งานเมลทดสอบ',
            'title_en' => 'Mail Test Show',
            'location_th' => 'กรุงเทพฯ',
            'location_en' => 'Bangkok',
            'capacity' => 5,
        ]);

        $first = $this->postJson('/api/events/mail-show/registrations', $this->person('mail@example.com', 2));
        $first->assertCreated();

        Mail::assertQueued(RegistrationConfirmationMail::class, function (RegistrationConfirmationMail $mail) use ($first) {
            return $mail->hasTo('mail@example.com')
                && $mail->duplicateEmail === false
                && $mail->registration->code === $first->json('registration.code')
                && $mail->registration->seats === 2;
        });

        $second = $this->postJson('/api/events/mail-show/registrations', [
            ...$this->person('mail@example.com', 1),
            'locale' => 'en',
        ]);
        $second->assertCreated();

        Mail::assertQueued(RegistrationConfirmationMail::class, function (RegistrationConfirmationMail $mail) use ($second) {
            return $mail->hasTo('mail@example.com')
                && $mail->duplicateEmail === true
                && $mail->registration->code === $second->json('registration.code')
                && $mail->registration->locale === 'en';
        });

        Mail::assertQueuedCount(2);
    }

    public function test_registration_still_succeeds_when_the_confirmation_email_fails(): void
    {
        Event::factory()->create([
            'slug' => 'mail-fail-show',
            'capacity' => 3,
        ]);

        Mail::shouldReceive('to')
            ->once()
            ->with('keep-going@example.com')
            ->andThrow(new \RuntimeException('SMTP unavailable'));

        $this->postJson('/api/events/mail-fail-show/registrations', $this->person('keep-going@example.com'))
            ->assertCreated()
            ->assertJsonPath('registration.email', 'keep-going@example.com');

        $this->assertSame(1, Registration::query()->where('email', 'keep-going@example.com')->count());
    }

    public function test_registration_stays_open_at_the_exact_close_time(): void
    {
        $close = now()->addHour()->startOfSecond();
        Event::factory()->create([
            'slug' => 'edge-show',
            'registration_close_at' => $close,
            'start_at' => $close->copy()->addDay(),
            'end_at' => $close->copy()->addDay()->addHours(2),
        ]);

        $this->travelTo($close);

        $this->postJson('/api/events/edge-show/registrations', $this->person('edge@example.com'))
            ->assertCreated();
    }

    public function test_admin_event_rules_cover_upload_and_registration_export(): void
    {
        $admin = User::factory()->create();
        $this->actingAs($admin, 'sanctum');

        $created = $this->postJson('/api/admin/events', $this->eventPayload([
            'title_en' => null,
            'excerpt_en' => null,
            'description_en' => null,
            'location_en' => null,
        ]));

        $created->assertCreated()->assertJsonPath('event.title_en', null);
        $eventId = $created->json('event.id');

        $this->postJson('/api/admin/events', $this->eventPayload([
            'slug' => 'missing-thai',
            'title_th' => '',
        ]))->assertUnprocessable()->assertJsonValidationErrors('title_th');

        Registration::factory()->create([
            'event_id' => $eventId,
            'first_name' => 'สมหญิง',
            'last_name' => 'ดนตรี',
            'email' => 'somying@example.com',
            'code' => 'VC-KEEP01',
        ]);
        Registration::factory()->create([
            'event_id' => $eventId,
            'email' => 'second@example.com',
            'code' => 'VC-KEEP02',
        ]);

        $this->putJson('/api/admin/events/'.$eventId, $this->eventPayload([
            'capacity' => 1,
        ]))->assertUnprocessable()->assertJsonValidationErrors('capacity');

        $this->deleteJson('/api/admin/events/'.$eventId)
            ->assertUnprocessable()
            ->assertJsonPath('code', 'has_registrations');

        $this->putJson('/api/admin/events/'.$eventId, $this->eventPayload([
            'status' => 'draft',
            'capacity' => 2,
        ]))->assertOk()->assertJsonPath('event.status', 'draft');

        $this->getJson('/api/events/sample-show')->assertNotFound();

        $this->getJson('/api/admin/events/'.$eventId.'/registrations?q=somying')
            ->assertOk()
            ->assertJsonPath('data.0.email', 'somying@example.com')
            ->assertJsonPath('meta.total', 1);

        $export = $this->get('/api/admin/events/'.$eventId.'/registrations/export?q=somying');
        $export->assertOk();
        $this->assertStringContainsString('somying@example.com', $export->streamedContent());
        $this->assertStringContainsString('VC-KEEP01', $export->streamedContent());

        foreach (Registration::query()->where('event_id', $eventId)->pluck('id') as $registrationId) {
            $this->deleteJson('/api/admin/events/'.$eventId.'/registrations/'.$registrationId)
                ->assertNoContent();
        }

        $this->deleteJson('/api/admin/events/'.$eventId)->assertNoContent();

        $uploadEvent = Event::factory()->create();
        Storage::fake('public');

        $jpeg = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==');
        $this->post('/api/admin/events/'.$uploadEvent->id.'/cover', [
            'cover' => UploadedFile::fake()->createWithContent('cover.png', $jpeg),
        ], ['Accept' => 'application/json'])->assertOk();

        $this->assertNotNull($uploadEvent->fresh()->cover_image);
        Storage::disk('public')->assertExists(
            str_replace('/storage/', '', (string) parse_url((string) $uploadEvent->fresh()->cover_image, PHP_URL_PATH))
        );

        $this->post('/api/admin/uploads', [
            'file' => UploadedFile::fake()->createWithContent('banner.png', $jpeg),
        ], ['Accept' => 'application/json'])->assertCreated()->assertJsonStructure(['url']);

        $this->post('/api/admin/events/'.$uploadEvent->id.'/cover', [
            'cover' => UploadedFile::fake()->create('notes.gif', 20, 'image/gif'),
        ], ['Accept' => 'application/json'])->assertUnprocessable();

        $this->post('/api/admin/events/'.$uploadEvent->id.'/cover', [
            'cover' => UploadedFile::fake()->create('big.jpg', 3000, 'image/jpeg'),
        ], ['Accept' => 'application/json'])->assertUnprocessable();
    }

    public function test_public_event_list_reports_full_and_past_phases(): void
    {
        $full = Event::factory()->create([
            'slug' => 'full-show',
            'capacity' => 1,
            'start_at' => now()->addDays(3),
            'end_at' => now()->addDays(3)->addHours(2),
            'registration_close_at' => now()->addDays(2),
        ]);
        Registration::factory()->create(['event_id' => $full->id]);

        Event::factory()->create([
            'slug' => 'already-past',
            'start_at' => now()->subDays(3),
            'end_at' => now()->subDays(3)->addHours(2),
            'registration_close_at' => now()->subDays(4),
        ]);

        Event::factory()->create([
            'slug' => 'hidden-draft',
            'status' => 'draft',
        ]);

        $response = $this->getJson('/api/events?locale=th')->assertOk();
        $phases = collect($response->json('events'))->pluck('phase', 'slug');

        $this->assertSame('full', $phases['full-show']);
        $this->assertSame(0, collect($response->json('events'))->firstWhere('slug', 'full-show')['seats_remaining']);
        $this->assertSame('past', $phases['already-past']);
        $this->assertArrayNotHasKey('hidden-draft', $phases->all());
    }

    public function test_public_event_list_filters_by_type_and_paginates(): void
    {
        Event::factory()->create([
            'slug' => 'open-upcoming',
            'start_at' => now()->addDays(4),
            'end_at' => now()->addDays(4)->addHours(2),
            'registration_close_at' => now()->addDays(3),
        ]);
        $full = Event::factory()->create([
            'slug' => 'full-upcoming',
            'capacity' => 1,
            'start_at' => now()->addDays(5),
            'end_at' => now()->addDays(5)->addHours(2),
            'registration_close_at' => now()->addDays(4),
        ]);
        Registration::factory()->create(['event_id' => $full->id]);
        Event::factory()->create([
            'slug' => 'ended-show',
            'start_at' => now()->subDays(2),
            'end_at' => now()->subDay(),
            'registration_close_at' => now()->subDays(3),
        ]);
        Event::factory()->create([
            'slug' => 'draft-show',
            'status' => 'draft',
        ]);

        $upcoming = $this->getJson('/api/events?locale=th&type=upcoming')->assertOk();
        $upcomingSlugs = collect($upcoming->json('events'))->pluck('slug');
        $this->assertTrue($upcomingSlugs->contains('open-upcoming'));
        $this->assertTrue($upcomingSlugs->contains('full-upcoming'));
        $this->assertFalse($upcomingSlugs->contains('ended-show'));
        $this->assertFalse($upcomingSlugs->contains('draft-show'));

        $past = $this->getJson('/api/events?locale=en&type=past')->assertOk();
        $this->assertSame(['ended-show'], collect($past->json('events'))->pluck('slug')->all());
        $this->assertSame('en', $past->json('locale'));

        $this->getJson('/api/events?locale=th&type=draft')
            ->assertUnprocessable()
            ->assertJsonPath('code', 'invalid');

        $page = $this->getJson('/api/events?locale=th&type=upcoming&page=1&per_page=1')->assertOk();
        $page->assertJsonPath('meta.current_page', 1)
            ->assertJsonPath('meta.per_page', 1)
            ->assertJsonPath('meta.total', 2)
            ->assertJsonCount(1, 'events');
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

    /**
     * @return array<string, int|string>
     */
    private function person(string $email, int $seats = 1): array
    {
        return [
            'first_name' => 'ทดสอบ',
            'last_name' => 'ระบบ',
            'email' => $email,
            'phone' => '0890001122',
            'locale' => 'th',
            'seats' => $seats,
            'consent' => true,
        ];
    }
}
