<?php

namespace App\Http\Controllers\Api;

use App\Enums\EventStatus;
use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Support\EventPayload;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class EventController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $locale = $request->query('locale') === 'en' ? 'en' : 'th';
        $type = $request->query('type');

        if ($type !== null && $type !== '' && ! in_array($type, ['upcoming', 'past'], true)) {
            return response()->json([
                'message' => 'ประเภทต้องเป็น upcoming หรือ past',
                'code' => 'invalid',
            ], 422);
        }

        $query = Event::query()
            ->where('status', EventStatus::Published)
            ->with('categories')
            ->withBookedSeats()
            ->orderBy('start_at');

        if ($type === 'upcoming') {
            $query->where('end_at', '>', now());
        } elseif ($type === 'past') {
            $query->where('end_at', '<=', now());
        }

        if ($request->query->has('page') || $request->query->has('per_page')) {
            $perPage = max(1, min((int) $request->query('per_page', 9), 50));
            $page = max(1, (int) $request->query('page', 1));
            $paginator = $query->paginate($perPage, ['*'], 'page', $page);

            return response()->json([
                'locale' => $locale,
                'type' => $type ?: null,
                'events' => collect($paginator->items())
                    ->map(fn (Event $event) => EventPayload::public($event, $locale))
                    ->values(),
                'meta' => [
                    'current_page' => $paginator->currentPage(),
                    'per_page' => $paginator->perPage(),
                    'total' => $paginator->total(),
                    'last_page' => $paginator->lastPage(),
                ],
            ]);
        }

        $events = $query
            ->get()
            ->map(fn (Event $event) => EventPayload::public($event, $locale))
            ->values();

        return response()->json([
            'locale' => $locale,
            'events' => $events,
        ]);
    }

    public function show(Request $request, string $slug): JsonResponse
    {
        $locale = $request->query('locale') === 'en' ? 'en' : 'th';

        $event = Event::query()
            ->where('slug', $slug)
            ->where('status', EventStatus::Published)
            ->with('categories')
            ->withBookedSeats()
            ->first();

        if ($event === null) {
            abort(404);
        }

        return response()->json([
            'locale' => $locale,
            'event' => EventPayload::public($event, $locale),
        ]);
    }
}
