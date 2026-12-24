<?php

namespace App\Http\Requests\Concerns;

use App\Enums\EventStatus;
use App\Models\Event;
use Illuminate\Validation\Rule;

trait ValidatesEventInput
{
    /**
     * @return array<string, mixed>
     */
    protected function eventRules(?Event $event): array
    {
        $minimumCapacity = max(1, (int) ($event?->registrations()->sum('seats') ?? 0));

        return [
            'slug' => [
                'required',
                'string',
                'max:255',
                'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/',
                Rule::unique('events', 'slug')->ignore($event),
            ],
            'title_th' => ['required', 'string', 'max:255'],
            'title_en' => ['nullable', 'string', 'max:255'],
            'excerpt_th' => ['required', 'string'],
            'excerpt_en' => ['nullable', 'string'],
            'description_th' => ['required', 'string'],
            'description_en' => ['nullable', 'string'],
            'cover_image' => ['nullable', 'string', 'max:2048'],
            'start_at' => ['required', 'date'],
            'end_at' => ['required', 'date', 'after:start_at'],
            'location_th' => ['required', 'string', 'max:255'],
            'location_en' => ['nullable', 'string', 'max:255'],
            'map_url' => ['nullable', 'url', 'max:2048'],
            'capacity' => ['required', 'integer', 'min:'.$minimumCapacity],
            'registration_close_at' => ['required', 'date'],
            'status' => ['required', Rule::enum(EventStatus::class)],
            'is_featured' => ['sometimes', 'boolean'],
            'category_ids' => ['sometimes', 'array'],
            'category_ids.*' => ['integer', 'distinct', Rule::exists('categories', 'id')],
        ];
    }

    /**
     * @return array<string, string>
     */
    protected function eventMessages(): array
    {
        return [
            'title_th.required' => 'กรุณากรอกชื่อภาษาไทย',
            'excerpt_th.required' => 'กรุณากรอกคำโปรยภาษาไทย',
            'description_th.required' => 'กรุณากรอกรายละเอียดภาษาไทย',
            'location_th.required' => 'กรุณากรอกสถานที่ภาษาไทย',
            'capacity.min' => 'จำนวนที่นั่งต้องไม่น้อยกว่าจำนวนที่ลงทะเบียนแล้ว',
            'end_at.after' => 'เวลาสิ้นสุดต้องอยู่หลังเวลาเริ่ม',
            'category_ids.array' => 'หมวดหมู่ต้องเป็นรายการ',
            'category_ids.*.exists' => 'ไม่พบหมวดหมู่ที่เลือก',
        ];
    }

    protected function prepareEventInput(): void
    {
        $cleared = [];

        foreach ([
            'title_en',
            'excerpt_en',
            'description_en',
            'location_en',
            'cover_image',
            'map_url',
        ] as $field) {
            if ($this->exists($field) && $this->input($field) === '') {
                $cleared[$field] = null;
            }
        }

        if ($cleared !== []) {
            $this->merge($cleared);
        }
    }
}
