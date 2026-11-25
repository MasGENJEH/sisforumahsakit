<?php

namespace App\Services;

use App\Helpers\AntrianHelper;
use App\Models\Obat;
use App\Models\ResepDetail;
use App\Repositories\Interfaces\AntrianApotekRepositoryInterface;
use App\Services\Interfaces\AntrianApotekServiceInterface;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AntrianApotekService extends BaseService implements AntrianApotekServiceInterface
{
    protected AntrianApotekRepositoryInterface $antrianApotekRepository;

    public function __construct(AntrianApotekRepositoryInterface $antrianApotekRepository)
    {
        parent::__construct($antrianApotekRepository);
        $this->antrianApotekRepository = $antrianApotekRepository;
    }

    public function getAll(array $fields = ['*'], int $perPage = 10, array $filters = [])
    {
        return $this->antrianApotekRepository->getAll($fields, $perPage, $filters);
    }

    public function create(array $data)
    {
        return DB::transaction(function () use ($data) {
            // Kurangi stok obat sesuai jumlah yang diresepkan saat resep dikirim ke apotek
            if (! empty($data['resep_id'])) {
                $details = ResepDetail::where('resep_id', $data['resep_id'])->get();

                $requiredByObat = [];
                foreach ($details as $detail) {
                    $obatId = (int) $detail->obat_id;
                    $requiredByObat[$obatId] = ($requiredByObat[$obatId] ?? 0) + (int) $detail->jumlah;
                }

                foreach ($requiredByObat as $obatId => $qty) {
                    $obat = Obat::where('id', $obatId)->lockForUpdate()->firstOrFail();

                    if ($obat->stok < $qty) {
                        throw ValidationException::withMessages([
                            'stok' => ["Stok obat {$obat->nama_obat} tidak mencukupi (tersedia: {$obat->stok}, dibutuhkan: {$qty})."],
                        ]);
                    }

                    $obat->decrement('stok', $qty);
                }
            }

            $antrianApotek = AntrianHelper::generateUniqueAntrianAptId();
            $data['no_antrian_apotek'] = $antrianApotek;

            return $this->antrianApotekRepository->create($data);
        });
    }

    public function getDisplayApotekData(?string $date = null): array
    {
        return $this->antrianApotekRepository->getDisplayApotekData($date);
    }
}
