<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class ResepDetailRequest extends FormRequest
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
        if ($this->has('resep_detail') && is_array($this->resep_detail)) {
            $this->merge($this->resep_detail);
        }

        $mergeData = [];

        if ($this->has('aturan_pakai')) {
            $mergeData['aturan_pakai'] = strtoupper($this->aturan_pakai);
        }

        if (! empty($mergeData)) {
            $this->merge($mergeData);
        }
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $isUpdate = $this->isMethod('put') || $this->isMethod('patch');

        return [
            'resep_id' => [$isUpdate ? 'sometimes' : 'required', 'integer', 'exists:resep_obat,id'],
            'obat_id' => [$isUpdate ? 'sometimes' : 'required', 'integer', 'exists:obat,id'],
            'jumlah' => [$isUpdate ? 'sometimes' : 'required', 'integer', 'min:1'],
            'aturan_pakai' => [$isUpdate ? 'sometimes' : 'required', 'string', 'max:100'],
        ];
    }

    public function attributes(): array
    {
        return [
            'resep_id' => 'Resep Obat',
            'obat_id' => 'Obat',
            'jumlah' => 'Jumlah Obat',
            'aturan_pakai' => 'Aturan Pakai',
        ];
    }

    public function messages(): array
    {
        return [
            'required' => ':attribute wajib diisi.',
            'exists' => ':attribute tidak ditemukan.',
            'integer' => ':attribute harus berupa angka / bilangan bulat.',
            'min' => ':attribute minimal bernilai :min.',
            'max' => ':attribute tidak boleh lebih dari :max karakter.',
        ];
    }
}
