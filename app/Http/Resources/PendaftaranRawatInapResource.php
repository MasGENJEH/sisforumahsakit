<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PendaftaranRawatInapResource extends JsonResource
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
            'pasien_id' => $this->pasien_id,
            'pasien' => $this->whenLoaded('pasien', function () {
                return [
                    'id' => $this->pasien->id,
                    'nama' => $this->pasien->nama,
                    'no_rm' => $this->pasien->no_rm,
                ];
            }),
            'ruang_rawat_inap_id' => $this->ruang_rawat_inap_id,
            'ruang_rawat_inap' => $this->whenLoaded('ruangRawatInap', function () {
                return [
                    'id' => $this->ruangRawatInap->id,
                    'nama_ruangan' => $this->ruangRawatInap->nama_ruangan,
                    'kelas' => $this->ruangRawatInap->kelas,
                    'kode_ruang' => $this->ruangRawatInap->kode_ruang,
                ];
            }),
            'dokter_pj_id' => $this->dokter_pj_id,
            'dokter_pj' => $this->whenLoaded('dokterPj', function () {
                return [
                    'id' => $this->dokterPj->id,
                    'nama' => $this->dokterPj->nama,
                ];
            }),
            'tgl_masuk' => $this->tgl_masuk,
            'tgl_keluar' => $this->tgl_keluar,
            'status' => $this->status,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
