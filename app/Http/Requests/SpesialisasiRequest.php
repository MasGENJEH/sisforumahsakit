<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SpesialisasiRequest extends FormRequest
{
    /**
     * Otorisasi request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Standardisasi input sebelum validasi dijalankan.
     */
    protected function prepareForValidation(): void
    {
        $mergeData = [];

        if ($this->has('kode_spesialisasi')) {
            $mergeData['kode_spesialisasi'] = strtoupper(trim($this->kode_spesialisasi));
        }

        if ($this->has('nama_spesialisasi')) {
            $mergeData['nama_spesialisasi'] = strtoupper(trim($this->nama_spesialisasi));
        }

        if ($this->has('gelar')) {
            $mergeData['gelar'] = trim($this->gelar);
        }

        if (!empty($mergeData)) {
            $this->merge($mergeData);
        }
    }

    /**
     * Aturan validasi input spesialisasi.
     */
    public function rules(): array
    {
        $spesialisasiId = $this->route('spesialisasi')
            ? $this->route('spesialisasi')->id ?? $this->route('spesialisasi')
            : null;

        return [
            'kode_spesialisasi' => [
                'required',
                'string',
                'max:20',
                Rule::unique('spesialisasi', 'kode_spesialisasi')->ignore($spesialisasiId),
            ],
            'nama_spesialisasi' => [
                'required',
                'string',
                'max:100',
            ],
            'gelar' => [
                'nullable',
                'string',
                'max:20',
            ],
            'deskripsi' => [
                'nullable',
                'string',
            ],
        ];
    }

    /**
     * Kustomisasi nama atribut untuk pesan error.
     */
    public function attributes(): array
    {
        return [
            'kode_spesialisasi' => 'Kode Spesialisasi',
            'nama_spesialisasi' => 'Nama Spesialisasi',
            'gelar' => 'Gelar Profesi',
            'deskripsi' => 'Deskripsi Layanan',
        ];
    }

    /**
     * Pesan validasi berbahasa Indonesia.
     */
    public function messages(): array
    {
        return [
            'required' => ':attribute wajib diisi.',
            'unique' => ':attribute sudah terdaftar di sistem.',
            'string' => ':attribute harus berupa teks valid.',
            'max' => ':attribute tidak boleh melebihi :max karakter.',
        ];
    }
}