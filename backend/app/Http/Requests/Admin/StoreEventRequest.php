<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\Concerns\ValidatesEventInput;
use Illuminate\Foundation\Http\FormRequest;

class StoreEventRequest extends FormRequest
{
    use ValidatesEventInput;

    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return $this->eventRules(null);
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return $this->eventMessages();
    }

    protected function prepareForValidation(): void
    {
        $this->prepareEventInput();

        if (! $this->exists('is_featured')) {
            $this->merge(['is_featured' => false]);
        }
    }
}
