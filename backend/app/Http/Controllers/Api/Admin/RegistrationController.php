<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\Registration;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

class RegistrationController extends Controller
{
    public function index(Request $request, Event $event): JsonResponse
    {
        $perPage = min(100, max(1, $request->integer('per_page', 20)));

        $registrations = $this->filtered($request, $event)
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate($perPage)
            ->withQueryString();

        return response()->json([
            'data' => collect($registrations->items())->map(fn (Registration $row) => $this->payload($row))->values(),
            'meta' => [
                'current_page' => $registrations->currentPage(),
                'last_page' => $registrations->lastPage(),
                'per_page' => $registrations->perPage(),
                'total' => $registrations->total(),
            ],
        ]);
    }

    public function destroy(Event $event, Registration $registration): JsonResponse
    {
        abort_unless($registration->event_id === $event->id, 404);

        $registration->delete();

        return response()->json(null, 204);
    }

    public function export(Request $request, Event $event): StreamedResponse
    {
        $rows = $this->filtered($request, $event)
            ->orderBy('created_at')
            ->orderBy('id')
            ->get();

        $filename = 'registrations-'.$event->slug.'.csv';

        return response()->streamDownload(function () use ($rows) {
            $out = fopen('php://output', 'w');

            if ($out === false) {
                return;
            }

            fwrite($out, "\xEF\xBB\xBF");
            fputcsv($out, [
                'code',
                'first_name',
                'last_name',
                'email',
                'phone',
                'company',
                'locale',
                'seats',
                'created_at',
            ]);

            foreach ($rows as $row) {
                fputcsv($out, [
                    $row->code,
                    $row->first_name,
                    $row->last_name,
                    $row->email,
                    $row->phone,
                    $row->company,
                    $row->locale,
                    $row->seats,
                    $row->created_at?->timezone('Asia/Bangkok')->toDateTimeString(),
                ]);
            }

            fclose($out);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    /**
     * @return HasMany<Registration, Event>
     */
    private function filtered(Request $request, Event $event): HasMany
    {
        return $event->registrations()
            ->when($request->filled('q'), function (Builder $query) use ($request) {
                $like = '%'.addcslashes($request->string('q')->toString(), '%_\\').'%';
                $query->where(function (Builder $inner) use ($like) {
                    $inner->where('first_name', 'like', $like)
                        ->orWhere('last_name', 'like', $like)
                        ->orWhere('email', 'like', $like)
                        ->orWhere('phone', 'like', $like)
                        ->orWhere('company', 'like', $like)
                        ->orWhere('code', 'like', $like);
                });
            });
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
