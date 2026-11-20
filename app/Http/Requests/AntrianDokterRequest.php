<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class AntrianDokterRequest extends FormRequest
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
        if ($this->has('keluhan')) {
            $mergeData['keluhan'] = strtoupper($this->keluhan);
        }
        if ($this->has('diagnosa')) {
            $mergeData['diagnosa'] = strtoupper($this->diagnosa);
        }

        if (! empty($mergeData)) {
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
        $rules = [
            'pasien_id' => ['required', 'exists:pasien,id'],
            'dokter_id' => ['required', 'exists:dokter,id'],
            'tanggal_kunjungan' => ['required'],
            'keluhan' => ['required', 'string'],
            'diagnosa' => ['nullable', 'string'],
            'status' => ['nullable', 'in:Menunggu,Dipanggil,Diproses,Selesai,Dilewati,Batal'],
        ];

        if ($this->isMethod('put') || $this->isMethod('patch')) {
            $rules['pasien_id'] = ['sometimes', 'required', 'exists:pasien,id'];
            $rules['dokter_id'] = ['sometimes', 'required', 'exists:dokter,id'];
            $rules['tanggal_kunjungan'] = ['sometimes', 'required'];
            $rules['keluhan'] = ['sometimes', 'required', 'string'];
        }

        return $rules;
    }

    public function attributes(): array
    {
        return [
            'pasien_id' => 'Data Pasien',
            'dokter_id' => 'Data Dokter',
            'tanggal_kunjungan' => 'Tanggal Kunjungan',
            'keluhan' => 'Keluhan Pasien',
            'diagnosa' => 'Diagnosa Medis',
            'status' => 'Status Antrian',
        ];
    }

    public function messages(): array
    {
        return [
            'required' => ':attribute wajib diisi.',
            'exists' => ':attribute tidak ditemukan dalam sistem.',
            'date_format' => 'Format :attribute harus DD-MM-YYYY.',
            'string' => ':attribute harus berupa teks.',
        ];
    }
}
