<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ResepDetailResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'resep_id' => $this->resep_id,
            'obat_id' => $this->obat_id,
            'jumlah' => $this->jumlah,
            'aturan_pakai' => $this->aturan_pakai,
            'obat' => $this->whenLoaded('obat', function () {
                return [
                    'id' => $this->obat->id,
                    'kode_obat' => $this->obat->kode_obat,
                    'nama_obat' => $this->obat->nama_obat,
                    'kategori' => $this->obat->kategori,
                ];
            }),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
