<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\Validator;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\Exceptions\HttpResponseException;

class StoreRegistrationRequest extends FormRequest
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
            'first_name' => ['required', 'string', 'max:100'],
            'last_name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:255'],
            'phone' => ['required', 'regex:/^0\d{8,9}$/'],
            'company' => ['nullable', 'string', 'max:120'],
            'locale' => ['required', 'in:th,en'],
            'seats' => ['required', 'integer', 'min:1'],
            'consent' => ['accepted'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'first_name.required' => 'กรุณากรอกชื่อ',
            'last_name.required' => 'กรุณากรอกนามสกุล',
            'email.required' => 'กรุณากรอกอีเมล',
            'email.email' => 'รูปแบบอีเมลไม่ถูกต้อง',
            'phone.required' => 'กรุณากรอกเบอร์โทรศัพท์',
            'phone.regex' => 'เบอร์โทรศัพท์ต้องเป็นตัวเลข 9–10 หลัก และขึ้นต้นด้วย 0',
            'locale.in' => 'ภาษาต้องเป็น th หรือ en',
            'seats.required' => 'กรุณาระบุจำนวนที่นั่ง',
            'seats.integer' => 'จำนวนที่นั่งต้องเป็นจำนวนเต็ม',
            'seats.min' => 'จำนวนที่นั่งต้องอย่างน้อย 1',
            'consent.accepted' => 'กรุณายินยอมก่อนส่งแบบฟอร์ม',
        ];
    }

    protected function failedValidation(Validator $validator): void
    {
        if ($validator->errors()->has('consent')) {
            throw new HttpResponseException(response()->json([
                'message' => 'กรุณายินยอมก่อนส่งแบบฟอร์ม',
                'code' => 'consent_required',
            ], 422));
        }

        parent::failedValidation($validator);
    }

    protected function prepareForValidation(): void
    {
        $phone = preg_replace('/\D+/', '', (string) $this->input('phone', '')) ?? '';

        if (str_starts_with($phone, '66')) {
            $phone = '0'.substr($phone, 2);
        }

        $company = trim((string) $this->input('company', ''));

        $this->merge([
            'first_name' => trim((string) $this->input('first_name', '')),
            'last_name' => trim((string) $this->input('last_name', '')),
            'email' => strtolower(trim((string) $this->input('email', ''))),
            'phone' => $phone,
            'company' => $company === '' ? null : $company,
            'locale' => $this->input('locale', 'th'),
            'seats' => $this->input('seats'),
        ]);
    }
}
