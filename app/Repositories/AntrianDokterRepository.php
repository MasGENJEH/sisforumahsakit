<?php

namespace App\Repositories;

use App\Models\AntrianDokter;
use App\Repositories\Interfaces\AntrianDokterRepositoryInterface;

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

        $results = [];
        foreach ($dokters as $dokter) {
            $dipanggilAktif = AntrianDokter::with('pasien')
                ->where('dokter_id', $dokter->id)
                ->whereDate('tanggal_kunjungan', $targetDate)
                ->where('status', 'Dipanggil')
                ->latest('updated_at')
                ->first();

            $menungguCount = AntrianDokter::where('dokter_id', $dokter->id)
                ->whereDate('tanggal_kunjungan', $targetDate)
                ->where('status', 'Menunggu')
                ->count();

            $menunggu = AntrianDokter::with('pasien')
                ->where('dokter_id', $dokter->id)
                ->whereDate('tanggal_kunjungan', $targetDate)
                ->where('status', 'Menunggu')
                ->orderBy('id', 'asc')
                ->limit(4)
                ->get();

            $results[] = [
                'dokter' => $dokter,
                'dipanggil_aktif' => $dipanggilAktif,
                'menunggu_count' => $menungguCount,
                'menunggu' => $menunggu,
            ];
        }

        return $results;
    }

    public function callPatient(int $id)
    {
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
    }

    public function updateStatus(int $id, string $status)
    {
        $antrian = AntrianDokter::with('dokter.spesialisasi', 'pasien')->findOrFail($id);
        $antrian->status = $status;
        $antrian->save();

        return $antrian->fresh(['dokter.spesialisasi', 'pasien']);
    }
}
