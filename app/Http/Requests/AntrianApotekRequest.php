<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AntrianApotekRequest extends FormRequest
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
        $isUpdate = $this->isMethod('put') || $this->isMethod('patch');

        return [
            'resep_id' => ['required', 'exists:resep_obat,id'],
            'pasien_id' => ['required', 'exists:pasien,id'],
            'pegawai_id' => [
                'nullable',
                Rule::exists('pegawai', 'id')->where(function ($query) use ($isUpdate) {
                    if ($isUpdate) {
                        $query->whereIn('jabatan', ['Apoteker', 'Admin'])->whereNull('deleted_at');
                    } else {
                        $query->where('jabatan', 'Apoteker')->whereNull('deleted_at');
                    }
                }),
            ],
            'status' => ['required', 'in:Menunggu Racik,Diproses,Siap Diambil,Selesai'],
            'waktu_mulai' => ['nullable', 'date_format:Y-m-d H:i:s'],
            'waktu_selesai' => ['nullable', 'date_format:Y-m-d H:i:s', 'after_or_equal:waktu_mulai'],
        ];
    }

    public function attributes(): array
    {
        return [
            'resep_id' => 'Data Resep Obat',
            'pasien_id' => 'Data Pasien',
            'pegawai_id' => 'Apoteker Penanggung Jawab',
            'status' => 'Status Antrean',
            'waktu_mulai' => 'Waktu Mulai Diproses',
            'waktu_selesai' => 'Waktu Selesai/Penyerahan',
        ];
    }

    public function messages(): array
    {
        return [
            'required' => ':attribute wajib diisi.',
            'exists' => ':attribute tidak ditemukan.',
            'in' => 'Pilihan :attribute tidak valid.',
            'date_format' => 'Format :attribute harus DD-MM-YYYY HH:mm:ss.',
            'after_or_equal' => ':attribute tidak boleh mendahului Waktu Mulai.',
            'pegawai_id.exists' => 'Pegawai yang didaftarkan harus memiliki jabatan Apoteker.',
        ];
    }
}
