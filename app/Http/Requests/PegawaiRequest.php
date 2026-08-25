<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PegawaiRequest extends FormRequest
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
        $pegawaiId = $this->route('pegawai') ? $this->route('pegawai')->id ?? $this->route('pegawai') : null;

        return [
            'nip' => [
                'required',
                'string',
                'max:20',
                Rule::unique('pegawai', 'nip')->ignore($pegawaiId),
            ],
            'nama' => ['required', 'string', 'max:100'],
            'jabatan' => ['required', 'in:Admin,Resepsionis,Apoteker,Perawat'],
            'no_hp' => [
                'required',
                'string',
                'max:15',
                'regex:/^([0-9\s\-\+\(\)]*)$/',
            ],
            'email' => [
                'required',
                'email',
                'max:100',
                Rule::unique('pegawai', 'email')->ignore($pegawaiId),
            ],
            'password' => [
                $this->isMethod('post') ? 'required' : 'nullable',
                'string',
                'min:8',
            ],
        ];
    }

    public function attributes(): array
    {
        return [
            'nip' => 'Nomor Induk Pegawai',
            'nama' => 'Nama Pegawai',
            'jabatan' => 'Jabatan Pegawai',
            'no_hp' => 'Nomor HP',
            'email' => 'Alamat Email',
            'password' => 'Kata Sandi',
        ];
    }

    /**
     * Kustomisasi pesan validasi.
     */
    public function messages(): array
    {
        return [
            'required' => ':attribute wajib diisi.',
            'unique' => ':attribute sudah terdaftar di sistem.',
            'in' => ':attribute yang dipilih tidak valid (Admin, Resepsionis, Apoteker, Perawat).',
            'regex' => 'Format :attribute tidak valid.',
        ];
    }
}
