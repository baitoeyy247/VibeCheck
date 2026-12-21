<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UploadFileRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;

class UploadController extends Controller
{
    public function store(UploadFileRequest $request): JsonResponse
    {
        $path = $request->file('file')?->store('contents', 'public');

        return response()->json([
            'url' => Storage::disk('public')->url((string) $path),
        ], 201);
    }
}
