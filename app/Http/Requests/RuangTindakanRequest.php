<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class RuangTindakanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $mergeData = [];
        if ($this->has('nama_ruangan')) {
            $mergeData['nama_ruangan'] = strtoupper($this->nama_ruangan);
        }
        if ($this->has('jenis_tindakan')) {
            $mergeData['jenis_tindakan'] = strtoupper($this->jenis_tindakan);
        }

        if (!empty($mergeData)) {
            $this->merge($mergeData);
        }
    }

    public function rules(): array
    {
        return [
            'nama_ruangan' => ['required', 'string', 'max:50'],
            'jenis_tindakan' => ['required', 'string', 'max:100'],
            'status' => ['required', 'in:Tersedia,Digunakan,Pemeliharaan'],
        ];
    }

    public function attributes(): array
    {
        return [
            'kode_ruang' => 'Kode Ruang Tindakan',
            'nama_ruangan' => 'Nama Ruangan',
            'jenis_tindakan' => 'Jenis Tindakan Medis',
            'status' => 'Status Ruangan',
        ];
    }

    public function messages(): array
    {
        return [
            'required' => ':attribute wajib diisi.',
            'unique' => ':attribute sudah terdaftar di sistem.',
            'max' => ':attribute tidak boleh lebih dari :max karakter.',
            'in' => ':attribute yang dipilih tidak valid (Tersedia, Digunakan, Pemeliharaan).',
        ];
    }
}
