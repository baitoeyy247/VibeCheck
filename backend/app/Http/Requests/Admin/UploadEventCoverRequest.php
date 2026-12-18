<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class UploadEventCoverRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'cover' => [
                'required',
                'file',
                'mimes:jpg,jpeg,png,webp',
                'mimetypes:image/jpeg,image/png,image/webp',
                'max:2048',
            ],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'cover.mimes' => 'อัปโหลดได้เฉพาะไฟล์ jpg, png หรือ webp',
            'cover.mimetypes' => 'อัปโหลดได้เฉพาะไฟล์ jpg, png หรือ webp',
            'cover.max' => 'ขนาดไฟล์ต้องไม่เกิน 2MB',
        ];
    }
}
