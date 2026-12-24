<?php

namespace App\Http\Controllers\Api\Admin;

use App\Enums\ContentPage;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateSiteContentRequest;
use App\Models\SiteContent;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\ValidationException;

class ContentController extends Controller
{
    public function show(string $page): JsonResponse
    {
        $contentPage = $this->page($page);

        return response()->json($this->payload($contentPage));
    }

    public function update(UpdateSiteContentRequest $request, string $page): JsonResponse
    {
        $contentPage = $this->page($page);

        $rows = SiteContent::query()
            ->where('page', $contentPage)
            ->get()
            ->keyBy('key');

        foreach ($request->validated('items') as $item) {
            if (str_starts_with((string) $item['key'], 'hero_')) {
                continue;
            }

            $row = $rows->get($item['key']);

            if ($row === null) {
                throw ValidationException::withMessages([
                    'items' => ["ไม่พบคีย์ {$item['key']} ในหน้านี้ และเพิ่มคีย์ใหม่ไม่ได้"],
                ]);
            }

            $row->update([
                'value_th' => $item['value_th'],
                'value_en' => $item['value_en'] ?? null,
            ]);
        }

        return response()->json($this->payload($contentPage));
    }

    private function page(string $page): ContentPage
    {
        $contentPage = ContentPage::tryFrom($page);
        abort_if($contentPage === null, 404);

        return $contentPage;
    }

    /**
     * @return array{page: string, items: list<array<string, mixed>>}
     */
    private function payload(ContentPage $page): array
    {
        $items = SiteContent::query()
            ->where('page', $page)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (SiteContent $row) => [
                'id' => $row->id,
                'key' => $row->key,
                'type' => $row->type->value,
                'label' => $row->label,
                'value_th' => $row->value_th,
                'value_en' => $row->value_en,
                'sort_order' => $row->sort_order,
                'updated_at' => $row->updated_at?->toIso8601String(),
            ])
            ->values();

        return [
            'page' => $page->value,
            'updated_at' => $items->max('updated_at'),
            'items' => $items,
        ];
    }
}
