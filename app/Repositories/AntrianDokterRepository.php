<?php

namespace App\Repositories;

use App\Models\AntrianDokter;
use App\Repositories\Interfaces\AntrianDokterRepositoryInterface;

class AntrianDokterRepository implements AntrianDokterRepositoryInterface
{
    public function getAll(array $fields, int $perPage, array $filters = [])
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

    public function create(array $data)
    {
        return AntrianDokter::create($data);
    }

    public function update(int $id, array $data)
    {
        $antrianDokter = AntrianDokter::findOrFail($id);
        $antrianDokter->update($data);

        return $antrianDokter;
    }

    public function delete(int $id)
    {
        $antrianDokter = AntrianDokter::findOrFail($id);
        $antrianDokter->delete();
    }
}
