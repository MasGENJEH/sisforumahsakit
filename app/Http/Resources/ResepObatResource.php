<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ResepObatResource extends JsonResource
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
            'antrian_dokter_id' => $this->antrian_dokter_id,
            'diagnosa' => $this->whenLoaded('antrianDokter', fn () => $this->antrianDokter?->diagnosa),
            'catatan_dokter' => $this->catatan_dokter,
            'antrian_dokter' => $this->whenLoaded('antrianDokter'),
            'items' => $this->whenLoaded('resepDetails', function () {
                return $this->resepDetails->map(function ($detail) {
                    return [
                        'id' => $detail->id,
                        'obat_id' => $detail->obat_id,
                        'nama_obat' => $detail->obat?->nama_obat,
                        'jumlah' => $detail->jumlah,
                        'aturan_pakai' => $detail->aturan_pakai,
                    ];
                });
            }),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
