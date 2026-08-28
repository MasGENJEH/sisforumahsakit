<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class PegawaiRuanganRequest extends FormRequest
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
        return [
            'pegawai_id' => ['required', 'exists:pegawai,id'],
            'ruang_rawat_inap_id' => ['required', 'exists:ruang_rawat_inap,id'],
            'shift' => ['required', 'in:Pagi,Siang,Malam'],
            'tanggal_tugas' => ['required', 'date_format:d-m-Y'],
        ];
    }

    public function attributes(): array
    {
        return [
            'pegawai_id' => 'Data Perawat/Pegawai',
            'ruang_rawat_inap_id' => 'Kamar Rawat Inap',
            'shift' => 'Shift Jaga',
            'tanggal_tugas' => 'Tanggal Penugasan',
        ];
    }

    public function messages(): array
    {
        return [
            'required' => ':attribute wajib diisi.',
            'exists' => ':attribute tidak ditemukan dalam data master.',
            'in' => ':attribute harus memilih antara Pagi, Siang, atau Malam.',
            'date_format' => 'Format :attribute harus DD-MM-YYYY.',
        ];
    }
}
