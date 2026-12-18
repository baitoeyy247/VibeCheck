<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreRegistrationRequest;
use App\Models\Registration;
use App\Services\EventRegistrationService;
use Illuminate\Http\JsonResponse;

class RegistrationController extends Controller
{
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
            'created_at' => $registration->created_at?->toIso8601String(),
        ];
    }
}
