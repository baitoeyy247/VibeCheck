<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\Concerns\ValidatesEventInput;
use App\Models\Event;
use Illuminate\Foundation\Http\FormRequest;

class UpdateEventRequest extends FormRequest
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
        $event = $this->route('event');

        return $this->eventRules($event instanceof Event ? $event : null);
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
    }
}
