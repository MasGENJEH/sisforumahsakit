<?php

namespace App\Services;

use App\Models\AntrianDokter;
use App\Models\Obat;
use App\Models\ResepObat;
use App\Repositories\Interfaces\ResepObatRepositoryInterface;
use App\Services\Interfaces\ResepObatServiceInterface;
use Illuminate\Support\Facades\DB;

class ResepObatService extends BaseService implements ResepObatServiceInterface
{
    protected ResepObatRepositoryInterface $resepObatRepository;

    public function __construct(ResepObatRepositoryInterface $resepObatRepository)
    {
        parent::__construct($resepObatRepository);
        $this->resepObatRepository = $resepObatRepository;
    }

    public function getAll(array $fields = ['*'], int $perPage = 15, array $filters = [])
    {
        return $this->resepObatRepository->getAll($fields, $perPage, $filters);
    }

    public function create(array $data)
    {
        return DB::transaction(function () use ($data) {
            // Update diagnosa pada AntrianDokter jika diisi
            if (! empty($data['antrian_dokter_id']) && isset($data['diagnosa'])) {
                AntrianDokter::where('id', $data['antrian_dokter_id'])->update([
                    'diagnosa' => $data['diagnosa'],
                ]);
            }

            // Buat header ResepObat
            $resepObat = $this->resepObatRepository->create([
                'antrian_dokter_id' => $data['antrian_dokter_id'],
                'catatan_dokter' => $data['catatan_dokter'] ?? null,
            ]);

            // Simpan detail obat (items) jika ada
            if (! empty($data['items']) && is_array($data['items'])) {
                foreach ($data['items'] as $item) {
                    $resepObat->resepDetails()->create([
                        'obat_id' => $item['obat_id'],
                        'jumlah' => $item['jumlah'],
                        'aturan_pakai' => $item['aturan_pakai'],
                    ]);

                    // Kurangi stok obat sesuai jumlah yang diresepkan
                    Obat::where('id', $item['obat_id'])->decrement('stok', $item['jumlah']);
                }
            }

            return $resepObat->load(['antrianDokter', 'resepDetails.obat']);
        });
    }

    public function update(int $id, array $data)
    {
        return DB::transaction(function () use ($id, $data) {
            $resepObat = ResepObat::findOrFail($id);

            // Update diagnosa pada AntrianDokter jika diisi
            $antrianDokterId = $data['antrian_dokter_id'] ?? $resepObat->antrian_dokter_id;
            if (isset($data['diagnosa'])) {
                AntrianDokter::where('id', $antrianDokterId)->update([
                    'diagnosa' => $data['diagnosa'],
                ]);
            }

            // Update ResepObat
            $updateData = [];
            if (isset($data['antrian_dokter_id'])) {
                $updateData['antrian_dokter_id'] = $data['antrian_dokter_id'];
            }
            if (array_key_exists('catatan_dokter', $data)) {
                $updateData['catatan_dokter'] = $data['catatan_dokter'];
            }

            if (! empty($updateData)) {
                $resepObat->update($updateData);
            }

            // Jika items dikirim, sinkronisasi / ganti detail resep
            if (isset($data['items']) && is_array($data['items'])) {
                // Kembalikan stok obat dari detail lama sebelum dihapus
                $existingDetails = $resepObat->resepDetails()->with('obat')->get();
                foreach ($existingDetails as $detail) {
                    Obat::where('id', $detail->obat_id)->increment('stok', $detail->jumlah);
                }

                $resepObat->resepDetails()->delete();
                foreach ($data['items'] as $item) {
                    $resepObat->resepDetails()->create([
                        'obat_id' => $item['obat_id'],
                        'jumlah' => $item['jumlah'],
                        'aturan_pakai' => $item['aturan_pakai'],
                    ]);

                    // Kurangi stok obat sesuai jumlah yang diresepkan
                    Obat::where('id', $item['obat_id'])->decrement('stok', $item['jumlah']);
                }
            }

            return $resepObat->fresh(['antrianDokter', 'resepDetails.obat']);
        });
    }
}
