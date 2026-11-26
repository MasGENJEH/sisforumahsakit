<?php

namespace App\Repositories;

use App\Models\AntrianApotek;
use App\Repositories\Interfaces\AntrianApotekRepositoryInterface;

class AntrianApotekRepository extends BaseRepository implements AntrianApotekRepositoryInterface
{
    public function __construct()
    {
        parent::__construct(new AntrianApotek());
    }

    public function getAll(array $fields = ['*'], int $perPage = 15, array $filters = [])
    {
        $query = AntrianApotek::with('resepObat', 'pasien', 'pegawai.user')->select($fields);

        if (!empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->whereHas('pasien', function ($qp) use ($search) {
                    $qp->where('nama', 'like', "%{$search}%")
                       ->orWhere('no_rm', 'like', "%{$search}%");
                });
            });
        }

        return $query->latest('id')->paginate($perPage);
    }

    public function getById(int $id, array $fields = ['*'])
    {
        return AntrianApotek::with('resepObat', 'pasien', 'pegawai.user')->select($fields)->findOrFail($id);
    }

    public function getDisplayApotekData(?string $date = null): array
    {
        $targetDate = $date ?: date('Y-m-d');

        $siapDiambilAktif = AntrianApotek::with('pasien', 'pegawai')
            ->whereDate('created_at', $targetDate)
            ->where('status', 'Siap Diambil')
            ->latest('updated_at')
            ->first();

        $menunggu = AntrianApotek::with('pasien', 'pegawai')
            ->whereDate('created_at', $targetDate)
            ->whereIn('status', ['Menunggu Racik', 'Diproses'])
            ->orderBy('id', 'asc')
            ->limit(4)
            ->get();

        $riwayatQuery = AntrianApotek::with('pasien', 'pegawai')
            ->whereDate('created_at', $targetDate);

        if ($siapDiambilAktif) {
            $riwayatQuery->where('id', '!=', $siapDiambilAktif->id);
        }

        $riwayat = $riwayatQuery->whereIn('status', ['Siap Diambil', 'Selesai'])
            ->latest('updated_at')
            ->limit(4)
            ->get();

        return [
            'siap_diambil_aktif' => $siapDiambilAktif,
            'menunggu' => $menunggu,
            'siap_diambil_riwayat' => $riwayat,
        ];
    }
}
