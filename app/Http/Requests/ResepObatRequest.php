<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ResepObatRequest extends FormRequest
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
        if ($this->has('resep_obat') && is_array($this->resep_obat)) {
            $this->merge($this->resep_obat);
        }

        $mergeData = [];

        if ($this->has('catatan_dokter')) {
            $mergeData['catatan_dokter'] = strtoupper($this->catatan_dokter);
        }

        if ($this->has('diagnosa')) {
            $mergeData['diagnosa'] = strtoupper($this->diagnosa);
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
        $resepObatId = $this->route('resep_obat')
            ? ($this->route('resep_obat')->id ?? $this->route('resep_obat'))
            : null;

        $isUpdate = $this->isMethod('put') || $this->isMethod('patch');

        return [
            'antrian_dokter_id' => [
                $isUpdate ? 'sometimes' : 'required',
                'integer',
                'exists:antrian_dokter,id',
                Rule::unique('resep_obat', 'antrian_dokter_id')->ignore($resepObatId),
            ],
            'diagnosa' => ['nullable', 'string', 'max:255'],
            'catatan_dokter' => ['nullable', 'string'],
            'items' => [$isUpdate ? 'nullable' : 'required', 'array', 'min:1'],
            'items.*.obat_id' => ['required_with:items', 'integer', 'exists:obat,id'],
            'items.*.jumlah' => ['required_with:items', 'integer', 'min:1'],
            'items.*.aturan_pakai' => ['required_with:items', 'string', 'max:100'],
        ];
    }

    public function attributes(): array
    {
        return [
            'antrian_dokter_id' => 'Antrean Pemeriksaan',
            'diagnosa' => 'Diagnosa Dokter',
            'catatan_dokter' => 'Catatan Tambahan Dokter',
            'items' => 'Daftar Obat',
            'items.*.obat_id' => 'Obat',
            'items.*.jumlah' => 'Jumlah Obat',
            'items.*.aturan_pakai' => 'Aturan Pakai',
        ];
    }

    public function messages(): array
    {
        return [
            'required' => ':attribute wajib diisi.',
            'required_with' => ':attribute wajib diisi jika :values disertakan.',
            'exists' => ':attribute tidak valid atau tidak ditemukan.',
            'unique' => 'Resep untuk antrean ini sudah pernah dibuat.',
            'array' => ':attribute harus berupa kumpulan data (array).',
            'min' => ':attribute minimal membutuhkan :min item.',
            'integer' => ':attribute harus berupa bilangan bulat.',
            'max' => ':attribute maksimal :max karakter.',
        ];
    }
}
