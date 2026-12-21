<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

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
            'items.*.value_th' => ['required', 'string'],
            'items.*.value_en' => ['nullable', 'string'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'items.*.value_th.required' => 'กรุณากรอกข้อความภาษาไทย',
        ];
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
