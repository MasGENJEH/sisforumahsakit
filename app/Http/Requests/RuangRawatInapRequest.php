<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class RuangRawatInapRequest extends FormRequest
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

        // if ($this->has('kode_ruang')) {
        //     $mergeData['kode_ruang'] = strtoupper($this->kode_ruang);
        // }

        if ($this->has('nama_ruangan')) {
            $mergeData['nama_ruangan'] = strtoupper($this->nama_ruangan);
        }

        if (!empty($mergeData)) {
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
        // $ruangId = $this->route('ruang_rawat_inap') ? $this->route('ruang_rawat_inap')->id ?? $this->route('ruang_rawat_inap') : null;

        return [
            // 'kode_ruang' => [
            //     'required',
            //     'string',
            //     'max:10',
            //     Rule::unique('ruang_rawat_inap', 'kode_ruang')->ignore($ruangId),
            // ],
            'nama_ruangan' => ['required', 'string', 'max:50'],
            'kelas' => ['required', 'in:VVIP,VIP,Kelas 1,Kelas 2,Kelas 3'],
            'kapasitas' => ['required', 'integer', 'min:1'],
            'tarif_per_hari' => ['required', 'numeric', 'min:0'],
        ];
    }

    public function attributes(): array
    {
        return [
            // 'kode_ruang' => 'Kode Ruangan',
            'nama_ruangan' => 'Nama Ruangan',
            'kelas' => 'Kelas Perawatan',
            'kapasitas' => 'Kapasitas Tempat Tidur',
            'tarif_per_hari' => 'Tarif per Hari',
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
            'in' => ':attribute yang dipilih tidak valid (VVIP, VIP, Kelas 1, Kelas 2, Kelas 3).',
            'integer' => ':attribute harus berupa bilangan bulat.',
            'numeric' => ':attribute harus berupa angka.',
            'min' => ':attribute minimal bernilai :min.',
        ];
    }
}