<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class PendaftaranRawatInapRequest extends FormRequest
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
        $rules = [
            'pasien_id' => ['required', 'exists:pasien,id'],
            'ruang_rawat_inap_id' => ['required', 'exists:ruang_rawat_inap,id'],
            'dokter_pj_id' => ['required', 'exists:dokter,id'],
            'tgl_masuk' => ['required', 'date_format:d-m-Y H:i:s'],
            'tgl_keluar' => ['nullable', 'date_format:d-m-Y H:i:s', 'after_or_equal:tgl_masuk'],
            'status' => ['nullable', 'in:Dirawat,Selesai,Pulang,Rujuk'],
        ];

        if ($this->isMethod('put') || $this->isMethod('patch')) {
            $rules['pasien_id'] = ['sometimes', 'required', 'exists:pasien,id'];
            $rules['ruang_rawat_inap_id'] = ['sometimes', 'required', 'exists:ruang_rawat_inap,id'];
            $rules['dokter_pj_id'] = ['sometimes', 'required', 'exists:dokter,id'];
            $rules['tgl_masuk'] = ['sometimes', 'required', 'date_format:d-m-Y H:i:s'];
        }

        return $rules;
    }

    public function attributes(): array
    {
        return [
            'pasien_id' => 'Data Pasien',
            'ruang_rawat_inap_id' => 'Kamar Rawat Inap',
            'dokter_pj_id' => 'Dokter Penanggung Jawab',
            'tgl_masuk' => 'Tanggal Masuk Rawat',
            'tgl_keluar' => 'Tanggal Keluar Rawat',
            'status' => 'Status Rawat Inap',
        ];
    }

    public function messages(): array
    {
        return [
            'required' => ':attribute wajib diisi.',
            'exists' => ':attribute tidak valid atau tidak ditemukan.',
            'date_format' => 'Format :attribute harus berupa DD-MM-YYYY HH:mm:ss.',
            'after_or_equal' => ':attribute tidak boleh lebih awal dari Tanggal Masuk.',
        ];
    }
}
