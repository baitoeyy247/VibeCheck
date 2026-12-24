<?php

namespace App\Http\Requests\Admin;

use App\Models\Category;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateCategoryRequest extends FormRequest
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
        $category = $this->route('category');
        $presence = $this->isMethod('patch') ? 'sometimes' : 'required';

        return [
            'name' => [$presence, 'string', 'max:255'],
            'slug' => [
                $presence,
                'string',
                'max:255',
                'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/',
                Rule::unique('categories', 'slug')->ignore($category instanceof Category ? $category : null),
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
        $normalized = [];

        if ($this->exists('name')) {
            $normalized['name'] = trim((string) $this->input('name', ''));
        }

        if ($this->exists('slug')) {
            $normalized['slug'] = strtolower(trim((string) $this->input('slug', '')));
        }

        if ($normalized !== []) {
            $this->merge($normalized);
        }
    }
}
