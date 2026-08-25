<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PasienRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $pasienId = $this->route('pasien') ? $this->route('pasien')->id ?? $this->route('pasien') : null;

        return [
            'no_rm' => [
                'nullable',
                'string',
                'max:15',
                Rule::unique('pasien', 'no_rm')->ignore($pasienId),
            ],
            'nik' => [
                'required',
                'string',
                'size:16',
                'regex:/^[0-9]+$/',
                Rule::unique('pasien', 'nik')->ignore($pasienId),
            ],
            'nama' => ['required', 'string', 'max:100'],
            'tanggal_lahir' => ['required', 'date', 'before_or_equal:today'],
            'jenis_kelamin' => ['required', 'in:L,P'],
            'alamat' => ['required', 'string'],
            'no_hp' => ['required', 'string', 'max:15', 'regex:/^([0-9\s\-\+\(\)]*)$/'],
        ];
    }

    public function attributes(): array
    {
        return [
            'no_rm' => 'Nomor Rekam Medis (No. RM)',
            'nik' => 'NIK (Nomor Induk Kependudukan)',
            'nama' => 'Nama Pasien',
            'tanggal_lahir' => 'Tanggal Lahir',
            'jenis_kelamin' => 'Jenis Kelamin',
            'alamat' => 'Alamat Pasien',
            'no_hp' => 'Nomor HP/Telepon',
        ];
    }

    public function messages(): array
    {
        return [
            'required' => ':attribute wajib diisi.',
            'unique' => ':attribute sudah terdaftar di sistem.',
            'size' => ':attribute harus berjumlah :size digit angka.',
            'before_or_equal' => ':attribute tidak boleh melebihi tanggal hari ini.',
            'in' => ':attribute yang dipilih tidak valid (pilih L atau P).',
            'regex' => 'Format :attribute tidak valid.',
            'max' => ':attribute tidak boleh lebih dari :max karakter.',
        ];
    }
}
