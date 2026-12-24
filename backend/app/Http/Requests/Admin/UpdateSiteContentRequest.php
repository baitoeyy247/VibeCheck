<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class UpdateSiteContentRequest extends FormRequest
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
            'items' => ['required', 'array', 'min:1'],
            'items.*.key' => ['required', 'string', 'max:255'],
            'items.*.value_th' => ['nullable', 'string'],
            'items.*.value_en' => ['nullable', 'string'],
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator) {
            $items = $this->input('items');

            if (! is_array($items)) {
                return;
            }

            foreach ($items as $index => $item) {
                if (! is_array($item)) {
                    continue;
                }

                $key = (string) ($item['key'] ?? '');
                if (str_starts_with($key, 'hero_')) {
                    continue;
                }

                if (! filled($item['value_th'] ?? null)) {
                    $validator->errors()->add("items.$index.value_th", 'กรุณากรอกข้อความภาษาไทย');
                }
            }
        });
    }

    protected function prepareForValidation(): void
    {
        $items = $this->input('items');

        if (! is_array($items)) {
            return;
        }

        $this->merge([
            'items' => array_map(function ($item) {
                if (! is_array($item)) {
                    return $item;
                }

                if (array_key_exists('value_en', $item) && $item['value_en'] === '') {
                    $item['value_en'] = null;
                }

                return $item;
            }, $items),
        ]);
    }
}
