<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ObatRequest extends FormRequest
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
        // if ($this->has('kode_obat')) {
        //     $mergeData['kode_obat'] = strtoupper($this->kode_obat);
        // }
        if ($this->has('nama_obat')) {
            $mergeData['nama_obat'] = strtoupper($this->nama_obat);
        }
        if ($this->has('kategori')) {
            $mergeData['kategori'] = strtolower($this->kategori);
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
        $obatId = $this->route('obat') ? $this->route('obat')->id ?? $this->route('obat') : null;

        return [
            // 'kode_obat' => ['required', 'string', 'max:15', Rule::unique('obat', 'kode_obat')->ignore($obatId)],
            'nama_obat' => ['required', 'string', 'max:100'],
            'kategori' => ['required', 'string', 'max:50'],
            'stok' => ['required', 'integer', 'min:0'],
            'harga' => ['required', 'numeric', 'min:0'],
        ];
    }

    public function attributes(): array
    {
        return [
            'kode_obat' => 'Kode Obat',
            'nama_obat' => 'Nama Obat',
            'kategori' => 'Kategori Obat',
            'stok' => 'Jumlah Stok',
            'harga' => 'Harga Satuan',
        ];
    }

    public function messages(): array
    {
        return [
            'required' => ':attribute wajib diisi.',
            'unique' => ':attribute sudah terdaftar.',
            'integer' => ':attribute harus berupa bilangan bulat.',
            'numeric' => ':attribute harus berupa angka.',
            'min' => ':attribute minimal bernilai :min.',
            'max' => ':attribute tidak boleh melebihi :max karakter.',
        ];
    }
}
