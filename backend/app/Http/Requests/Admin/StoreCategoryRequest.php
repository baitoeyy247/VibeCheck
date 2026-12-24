<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreCategoryRequest extends FormRequest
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
            'name' => ['required', 'string', 'max:255'],
            'slug' => [
                'required',
                'string',
                'max:255',
                'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/',
                Rule::unique('categories', 'slug'),
            ],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'name.required' => 'กรุณากรอกชื่อหมวดหมู่',
            'slug.required' => 'กรุณากรอก slug ของหมวดหมู่',
            'slug.regex' => 'slug ใช้ได้เฉพาะตัวพิมพ์เล็ก ตัวเลข และขีดกลาง',
            'slug.unique' => 'slug นี้ถูกใช้แล้ว',
        ];
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'name' => trim((string) $this->input('name', '')),
            'slug' => strtolower(trim((string) $this->input('slug', ''))),
        ]);
    }
}
