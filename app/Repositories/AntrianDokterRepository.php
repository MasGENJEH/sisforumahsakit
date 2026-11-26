<?php

namespace App\Repositories;

use App\Models\AntrianDokter;
use App\Repositories\Interfaces\AntrianDokterRepositoryInterface;
use Illuminate\Support\Facades\DB;

class AntrianDokterRepository extends BaseRepository implements AntrianDokterRepositoryInterface
{
    public function __construct()
    {
        parent::__construct(new AntrianDokter());
    }

    public function getAll(array $fields = ['*'], int $perPage = 15, array $filters = [])
    {
        $query = AntrianDokter::with('dokter', 'pasien')->select($fields);

        if (!empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (!empty($filters['tanggal_kunjungan'])) {
            $query->whereDate('tanggal_kunjungan', $filters['tanggal_kunjungan']);
        }

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('no_antrian', 'like', "%{$search}%")
                  ->orWhere('keluhan', 'like', "%{$search}%")
                  ->orWhereHas('pasien', function ($qp) use ($search) {
                      $qp->where('nama', 'like', "%{$search}%")
                         ->orWhere('no_rm', 'like', "%{$search}%");
                  })
                  ->orWhereHas('dokter', function ($qd) use ($search) {
                      $qd->where('nama', 'like', "%{$search}%");
                  });
            });
        }

        if (!empty($filters['dokter_id'])) {
            $query->where('dokter_id', $filters['dokter_id']);
        }

        if (!empty($filters['pasien_id'])) {
            $query->where('pasien_id', $filters['pasien_id']);
        }

        return $query->latest('id')->paginate($perPage);
    }

    public function getById(int $id, array $fields = ['*'])
    {
        return AntrianDokter::with('dokter', 'pasien')->select($fields)->findOrFail($id);
    }

    public function getTodayQueueByDokter(int $dokterId, ?string $date = null): array
    {
        $targetDate = $date ?: date('Y-m-d');

        $menunggu = AntrianDokter::with('pasien', 'dokter.spesialisasi')
            ->where('dokter_id', $dokterId)
            ->whereDate('tanggal_kunjungan', $targetDate)
            ->where('status', 'Menunggu')
            ->orderBy('id', 'asc')
            ->get();

        $dipanggil = AntrianDokter::with('pasien', 'dokter.spesialisasi')
            ->where('dokter_id', $dokterId)
            ->whereDate('tanggal_kunjungan', $targetDate)
            ->where('status', 'Dipanggil')
            ->latest('updated_at')
            ->first();

        $riwayat = AntrianDokter::with('pasien', 'dokter.spesialisasi')
            ->where('dokter_id', $dokterId)
            ->whereDate('tanggal_kunjungan', $targetDate)
            ->whereIn('status', ['Diproses', 'Selesai', 'Dilewati'])
            ->latest('updated_at')
            ->get();

        return [
            'menunggu' => $menunggu,
            'dipanggil' => $dipanggil,
            'riwayat' => $riwayat,
        ];
    }

    public function getDisplayPoli(int $dokterId, ?string $date = null): array
    {
        $targetDate = $date ?: date('Y-m-d');
        $dokter = \App\Models\Dokter::with('spesialisasi')->find($dokterId);

        $dipanggilAktif = AntrianDokter::with('pasien')
            ->where('dokter_id', $dokterId)
            ->whereDate('tanggal_kunjungan', $targetDate)
            ->where('status', 'Dipanggil')
            ->latest('updated_at')
            ->first();

        $menunggu = AntrianDokter::with('pasien')
            ->where('dokter_id', $dokterId)
            ->whereDate('tanggal_kunjungan', $targetDate)
            ->where('status', 'Menunggu')
            ->orderBy('id', 'asc')
            ->limit(4)
            ->get();

        $riwayatQuery = AntrianDokter::with('pasien')
            ->where('dokter_id', $dokterId)
            ->whereDate('tanggal_kunjungan', $targetDate);

        if ($dipanggilAktif) {
            $riwayatQuery->where('id', '!=', $dipanggilAktif->id);
        }

        $riwayat = $riwayatQuery->whereIn('status', ['Diproses', 'Selesai', 'Dilewati'])
            ->latest('updated_at')
            ->limit(4)
            ->get();

        return [
            'dokter' => $dokter,
            'dipanggil_aktif' => $dipanggilAktif,
            'menunggu' => $menunggu,
            'dipanggil_riwayat' => $riwayat,
        ];
    }

    public function getAllDisplayPoli(?string $date = null): array
    {
        $targetDate = $date ?: date('Y-m-d');
        $dokters = \App\Models\Dokter::with('spesialisasi')->get();
        $dokterIds = $dokters->pluck('id')->all();

        if (empty($dokterIds)) {
            return [];
        }

        // Fetch all data in bulk: 3 queries instead of 1 + 3N
        $dipanggilAktifAll = AntrianDokter::with('pasien')
            ->whereIn('dokter_id', $dokterIds)
            ->whereDate('tanggal_kunjungan', $targetDate)
            ->where('status', 'Dipanggil')
            ->latest('updated_at')
            ->get()
            ->groupBy('dokter_id');

        $menungguAll = AntrianDokter::with('pasien')
            ->whereIn('dokter_id', $dokterIds)
            ->whereDate('tanggal_kunjungan', $targetDate)
            ->where('status', 'Menunggu')
            ->orderBy('id', 'asc')
            ->get()
            ->groupBy('dokter_id');

        $menungguCountAll = AntrianDokter::whereIn('dokter_id', $dokterIds)
            ->whereDate('tanggal_kunjungan', $targetDate)
            ->where('status', 'Menunggu')
            ->groupBy('dokter_id')
            ->pluck(DB::raw('count(*)'), 'dokter_id');

        $riwayatAll = AntrianDokter::with('pasien')
            ->whereIn('dokter_id', $dokterIds)
            ->whereDate('tanggal_kunjungan', $targetDate)
            ->whereIn('status', ['Diproses', 'Selesai', 'Dilewati'])
            ->latest('updated_at')
            ->get()
            ->groupBy('dokter_id');

        $results = [];
        foreach ($dokters as $dokter) {
            $dokterId = $dokter->id;

            $results[] = [
                'dokter' => $dokter,
                'dipanggil_aktif' => $dipanggilAktifAll->get($dokterId, collect())->first(),
                'menunggu_count' => (int) $menungguCountAll->get($dokterId, 0),
                'menunggu' => $menungguAll->get($dokterId, collect())->take(4),
                'dipanggil_riwayat' => $riwayatAll->get($dokterId, collect())->take(4),
            ];
        }

        return $results;
    }

    public function callPatient(int $id)
    {
        return DB::transaction(function () use ($id) {
            $antrian = AntrianDokter::with('dokter.spesialisasi', 'pasien')->findOrFail($id);

            // Transition any existing 'Dipanggil' queue for this doctor today to 'Dilewati'
            AntrianDokter::where('dokter_id', $antrian->dokter_id)
                ->whereDate('tanggal_kunjungan', $antrian->tanggal_kunjungan)
                ->where('id', '!=', $id)
                ->where('status', 'Dipanggil')
                ->update(['status' => 'Dilewati']);

            $antrian->status = 'Dipanggil';
            $antrian->save();

            return $antrian->fresh(['dokter.spesialisasi', 'pasien']);
        });
    }

    public function updateStatus(int $id, string $status)
    {
        $antrian = AntrianDokter::with('dokter.spesialisasi', 'pasien')->findOrFail($id);
        $antrian->status = $status;
        $antrian->save();

        return $antrian->fresh(['dokter.spesialisasi', 'pasien']);
    }
}
