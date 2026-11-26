<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AntrianApotekResource extends JsonResource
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
            'no_antrian_apotek' => $this->no_antrian_apotek,
            'resep_id' => $this->resep_id,
            'pasien_id' => $this->pasien_id,
            'pegawai_id' => $this->pegawai_id,
            'pegawai' => $this->whenLoaded('pegawai', function () {
                return [
                    'id' => $this->pegawai->id,
                    'user_id' => $this->pegawai->user_id,
                    'nip' => $this->pegawai->nip,
                    'nama' => $this->pegawai->nama,
                    'jabatan' => $this->pegawai->jabatan,
                    'email' => $this->pegawai->relationLoaded('user') ? ($this->pegawai->user?->email ?? null) : null,
                ];
            }),
            'pasien' => $this->whenLoaded('pasien', function () {
                return [
                    'id' => $this->pasien->id,
                    'nama' => $this->pasien->nama,
                    'no_rm' => $this->pasien->no_rm,
                    'nik' => $this->pasien->nik,
                ];
            }),
            'status' => $this->status,
            'waktu_mulai' => $this->waktu_mulai?->format('Y-m-d H:i:s'),
            'waktu_selesai' => $this->waktu_selesai?->format('Y-m-d H:i:s'),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
