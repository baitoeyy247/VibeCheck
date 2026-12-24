<?php

namespace App\Http\Controllers\Api\Admin;

use App\Exceptions\BusinessRuleException;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreEventRequest;
use App\Http\Requests\Admin\UpdateEventRequest;
use App\Http\Requests\Admin\UploadEventCoverRequest;
use App\Models\Event;
use App\Support\EventPayload;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class EventController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $perPage = min(100, max(1, $request->integer('per_page', 15)));

        $events = Event::query()
            ->with('categories')
            ->withBookedSeats()
            ->when($request->filled('status'), fn ($query) => $query->where('status', $request->string('status')->toString()))
            ->when($request->filled('q'), function ($query) use ($request) {
                $like = $this->like($request->string('q')->toString());
                $query->where(function ($inner) use ($like) {
                    $inner->where('title_th', 'like', $like)
                        ->orWhere('title_en', 'like', $like)
                        ->orWhere('slug', 'like', $like)
                        ->orWhere('location_th', 'like', $like)
                        ->orWhere('location_en', 'like', $like);
                });
            })
            ->orderByDesc('start_at')
            ->paginate($perPage)
            ->withQueryString();

        return response()->json([
            'data' => collect($events->items())
                ->map(fn (Event $event) => EventPayload::admin($event))
                ->values(),
            'meta' => [
                'current_page' => $events->currentPage(),
                'last_page' => $events->lastPage(),
                'per_page' => $events->perPage(),
                'total' => $events->total(),
            ],
        ]);
    }

    public function store(StoreEventRequest $request): JsonResponse
    {
        $event = Event::query()->create($request->safe()->except('category_ids'));
        $event->categories()->sync($request->validated('category_ids') ?? []);
        $this->keepSingleFeatured($event);
        $event->load(['categories']);
        $event->loadBookedSeats();

        return response()->json([
            'event' => EventPayload::admin($event),
        ], 201);
    }

    public function show(Event $event): JsonResponse
    {
        $event->load('categories');
        $event->loadBookedSeats();

        return response()->json([
            'event' => EventPayload::admin($event),
        ]);
    }

    public function update(UpdateEventRequest $request, Event $event): JsonResponse
    {
        $event->update($request->safe()->except('category_ids'));

        if ($request->exists('category_ids')) {
            $event->categories()->sync($request->validated('category_ids') ?? []);
        }

        $this->keepSingleFeatured($event);
        $event->load('categories');
        $event->loadBookedSeats();

        return response()->json([
            'event' => EventPayload::admin($event),
        ]);
    }

    public function destroy(Event $event): JsonResponse
    {
        if ($event->registrations()->exists()) {
            throw new BusinessRuleException(
                'has_registrations',
                'ลบงานที่มีผู้ลงทะเบียนแล้วไม่ได้ ให้เปลี่ยนสถานะเป็นฉบับร่างแทน',
            );
        }

        $this->deleteStoredCover($event->cover_image);
        $event->delete();

        return response()->json(null, 204);
    }

    public function uploadCover(UploadEventCoverRequest $request, Event $event): JsonResponse
    {
        $path = $request->file('cover')?->store('events', 'public');
        $previous = $event->cover_image;
        $event->update([
            'cover_image' => Storage::disk('public')->url((string) $path),
        ]);
        $this->deleteStoredCover($previous);
        $event->load('categories');
        $event->loadBookedSeats();

        return response()->json([
            'event' => EventPayload::admin($event),
        ]);
    }

    private function keepSingleFeatured(Event $event): void
    {
        if (! $event->is_featured) {
            return;
        }

        Event::query()
            ->where('id', '!=', $event->id)
            ->where('is_featured', true)
            ->update(['is_featured' => false]);
    }

    private function deleteStoredCover(?string $url): void
    {
        if ($url === null || $url === '') {
            return;
        }

        $path = parse_url($url, PHP_URL_PATH);

        if (! is_string($path) || ! str_starts_with($path, '/storage/')) {
            return;
        }

        $relative = ltrim(substr($path, strlen('/storage/')), '/');

        if ($relative !== '') {
            Storage::disk('public')->delete($relative);
        }
    }

    private function like(string $value): string
    {
        return '%'.addcslashes($value, '%_\\').'%';
    }
}
