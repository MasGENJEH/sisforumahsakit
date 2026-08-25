<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class DokterRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        // Ambil ID dokter jika dalam konteks update (route parameter 'dokter')
        $dokterId = $this->route('dokter') ? $this->route('dokter')->id ?? $this->route('dokter') : null;

        return [
            'sip' => [
                'required',
                'string',
                'max:30',
                Rule::unique('dokter', 'sip')->ignore($dokterId),
            ],
            'nama' => [
                'required',
                'string',
                'max:100',
            ],
            'spesialisasi_id' => [
                'required',
                'exists:spesialisasi,id',
            ],
            'no_hp' => [
                'required',
                'string',
                'max:15',
                'regex:/^([0-9\s\-\+\(\)]*)$/',
            ],
            'jadwal_praktik' => [
                'required',
                // Menerima input array terstruktur atau format string/JSON
                function ($attribute, $value, $fail) {
                    if (is_string($value)) {
                        json_decode($value);
                        if (json_last_error() !== JSON_ERROR_NONE && empty(trim($value))) {
                            $fail('Format '.$attribute.' harus berupa teks valid atau string JSON.');
                        }
                    } elseif (! is_array($value)) {
                        $fail('Format '.$attribute.' tidak valid.');
                    }
                },
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'required' => ':attribute wajib diisi.',
            'string' => ':attribute harus berupa teks.',
            'max' => ':attribute tidak boleh lebih dari :max karakter.',
            'unique' => ':attribute sudah terdaftar di sistem.',
            'regex' => 'Format :attribute tidak valid.',
        ];
    }

    protected function prepareForValidation(): void
    {
        // Jika input jadwal_praktik berupa JSON string, ubah menjadi array
        // agar Eloquent model yang memiliki cast 'array' tidak melakukan double encode.
        if (is_string($this->jadwal_praktik)) {
            $decoded = json_decode($this->jadwal_praktik, true);
            if (json_last_error() === JSON_ERROR_NONE) {
                $this->merge([
                    'jadwal_praktik' => $decoded,
                ]);
            }
        }
    }
}
