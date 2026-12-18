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

        $events = Event::query()
            ->where('status', EventStatus::Published)
            ->withCount('registrations')
            ->orderBy('start_at')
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
            ->withCount('registrations')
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
