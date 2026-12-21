<?php

namespace App\Http\Controllers\Api;

use App\Enums\ContentPage;
use App\Http\Controllers\Controller;
use App\Models\SiteContent;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ContentController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $page = ContentPage::tryFrom((string) $request->query('page', ''));

        if ($page === null) {
            abort(404);
        }

        $locale = $request->query('locale') === 'en' ? 'en' : 'th';

        $contents = SiteContent::query()
            ->where('page', $page)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->mapWithKeys(fn (SiteContent $row) => [$row->key => $row->localized($locale)]);

        return response()->json([
            'page' => $page->value,
            'locale' => $locale,
            'contents' => $contents,
        ]);
    }
}
