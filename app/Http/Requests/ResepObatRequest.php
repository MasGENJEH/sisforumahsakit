<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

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
        $mergeData = [];

        if ($this->has('catatan_dokter')) {
            $mergeData['catatan_dokter'] = strtoupper($this->catatan_dokter);
        }

        if ($this->has('items') && is_array($this->items)) {
            $items = $this->items;
            foreach ($items as &$item) {
                if (isset($item['aturan_pakai'])) {
                    $item['aturan_pakai'] = strtoupper($item['aturan_pakai']);
                }
            }
            $mergeData['items'] = $items;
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
        return [
            'antrian_dokter_id' => ['required', 'exists:antrian_dokter,id', 'unique:resep_obat,antrian_dokter_id'],
            'catatan_dokter' => ['nullable', 'string'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.obat_id' => ['required', 'exists:obat,id'],
            'items.*.jumlah' => ['required', 'integer', 'min:1'],
            'items.*.aturan_pakai' => ['required', 'string', 'max:100'],
        ];
    }

    public function attributes(): array
    {
        return [
            'antrian_dokter_id' => 'Antrean Pemeriksaan',
            'catatan_dokter' => 'Catatan Tambahan Dokter',
            'items' => 'Daftar Obat',
            'items.*.obat_id' => 'Item Obat',
            'items.*.jumlah' => 'Jumlah Obat',
            'items.*.aturan_pakai' => 'Aturan Pakai',
        ];
    }

    public function messages(): array
    {
        return [
            'required' => ':attribute wajib diisi.',
            'exists' => ':attribute tidak valid.',
            'unique' => 'Resep untuk antrean ini sudah pernah dibuat.',
            'array' => ':attribute harus berupa kumpulan data.',
            'min' => ':attribute minimal membutuhkan :min item.',
            'integer' => ':attribute harus berupa bilangan bulat.',
            'max' => ':attribute maksimal :max karakter.',
        ];
    }
}
