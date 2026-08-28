<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class PasienTindakanRequest extends FormRequest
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
        if ($this->has('catatan_tindakan')) {
            $this->merge(['catatan_tindakan' => strtoupper($this->catatan_tindakan)]);
        }
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'antrian_dokter_id' => ['required', 'exists:antrian_dokter,id'],
            'ruang_tindakan_id' => ['required', 'exists:ruang_tindakan,id'],
            'dokter_id' => ['required', 'exists:dokter,id'],
            'catatan_tindakan' => ['required', 'string'],
            'waktu_tindakan' => ['required', 'date_format:d-m-Y H:i:s'],
        ];
    }

    public function attributes(): array
    {
        return [
            'antrian_dokter_id' => 'ID Antrean Dokter',
            'ruang_tindakan_id' => 'Ruang Tindakan',
            'dokter_id' => 'Dokter Pelaksana',
            'catatan_tindakan' => 'Catatan Tindakan Medis',
            'waktu_tindakan' => 'Waktu Pelaksanaan',
        ];
    }

    public function messages(): array
    {
        return [
            'required' => ':attribute wajib diisi.',
            'exists' => ':attribute tidak ditemukan.',
            'date_format' => 'Format :attribute harus DD-MM-YYYY HH:mm:ss.',
        ];
    }
}
