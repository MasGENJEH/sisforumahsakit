<?php

namespace App\Http\Requests;

use App\Models\Pegawai;
use Closure;
use Illuminate\Foundation\Http\FormRequest;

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
                'integer',
                function (string $attribute, mixed $value, Closure $fail) use ($isUpdate) {
                    $jabatan = $isUpdate ? ['Apoteker', 'Admin'] : ['Apoteker'];

                    // Terima baik pegawai.id maupun users.id yang terhubung ke pegawai,
                    // karena controller tetap me-resolve ulang dari user yang login.
                    $valid = Pegawai::where('id', $value)
                        ->whereIn('jabatan', $jabatan)
                        ->whereNull('deleted_at')
                        ->exists()
                        || Pegawai::where('user_id', $value)
                        ->whereIn('jabatan', $jabatan)
                        ->whereNull('deleted_at')
                        ->exists();

                    if (! $valid) {
                        $fail('Pegawai yang didaftarkan harus memiliki jabatan Apoteker.');
                    }
                },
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
            'date_format' => 'Format :attribute harus YYYY-MM-DD HH:mm:ss.',
            'after_or_equal' => ':attribute tidak boleh mendahului Waktu Mulai.',
        ];
    }
}
