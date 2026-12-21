<?php

namespace App\Http\Controllers\Api;

use App\Enums\EventStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreRegistrationRequest;
use App\Models\Event;
use App\Models\Registration;
use App\Services\EventRegistrationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class RegistrationController extends Controller
{
    public function registered(Request $request, string $slug): JsonResponse
    {
        $email = strtolower(trim($request->string('email')->toString()));
        if (filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
            return response()->json([
                'message' => 'รูปแบบอีเมลไม่ถูกต้อง',
                'code' => 'invalid',
            ], 422);
        }

        $event = Event::query()
            ->where('slug', $slug)
            ->where('status', EventStatus::Published)
            ->first();

        if ($event === null) {
            abort(404);
        }

        $registered = $event->registrations()->where('email', $email)->exists();

        return response()->json([
            'registered' => $registered,
        ]);
    }

    public function store(
        StoreRegistrationRequest $request,
        string $slug,
        EventRegistrationService $registrations,
    ): JsonResponse {
        $registration = $registrations->register($slug, [
            'first_name' => $request->string('first_name')->toString(),
            'last_name' => $request->string('last_name')->toString(),
            'email' => $request->string('email')->toString(),
            'phone' => $request->string('phone')->toString(),
            'company' => $request->validated('company'),
            'locale' => $request->string('locale')->toString(),
            'seats' => $request->integer('seats'),
        ]);

        return response()->json([
            'registration' => $this->payload($registration),
        ], 201);
    }

    /**
     * @return array<string, mixed>
     */
    private function payload(Registration $registration): array
    {
        return [
            'id' => $registration->id,
            'code' => $registration->code,
            'first_name' => $registration->first_name,
            'last_name' => $registration->last_name,
            'email' => $registration->email,
            'phone' => $registration->phone,
            'company' => $registration->company,
            'locale' => $registration->locale,
            'seats' => $registration->seats,
            'created_at' => $registration->created_at?->toIso8601String(),
        ];
    }
}
