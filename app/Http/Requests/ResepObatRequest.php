<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ResepObatRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $mergeData = [];

        if ($this->has('catatan_dokter')) {
            $mergeData['catatan_dokter'] = strtoupper($this->catatan_dokter);
        }

        if (!empty($mergeData)) {
            $this->merge($mergeData);
        }
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $resepObatId = $this->route('resep_obat')
            ? ($this->route('resep_obat')->id ?? $this->route('resep_obat'))
            : null;

        return [
            'antrian_dokter_id' => [
                'required',
                'exists:antrian_dokter,id',
                Rule::unique('resep_obat', 'antrian_dokter_id')->ignore($resepObatId),
            ],
            'catatan_dokter' => ['nullable', 'string'],
        ];
    }

    public function attributes(): array
    {
        return [
            'antrian_dokter_id' => 'Antrean Pemeriksaan',
            'catatan_dokter' => 'Catatan Tambahan Dokter',
        ];
    }

    public function messages(): array
    {
        return [
            'required' => ':attribute wajib diisi.',
            'exists' => ':attribute tidak valid.',
            'unique' => 'Resep untuk antrean ini sudah pernah dibuat.',
            'array' => ':attribute harus berupa kumpulan data.',
            'min' => ':attribute minimal membutuhkan :min item.',
            'integer' => ':attribute harus berupa bilangan bulat.',
            'max' => ':attribute maksimal :max karakter.',
        ];
    }
}
