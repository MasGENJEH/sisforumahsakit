<?php

namespace App\Repositories;

use App\Models\AntrianApotek;

class AntrianApotekRepository
{
    public function getAll(array $fields, int $perPage, array $filters = [])
    {
        $query = AntrianApotek::with('resepObat', 'pasien', 'pegawai')->select($fields);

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

    public function getById(int $id, array $fields)
    {
        return AntrianApotek::with('resepObat', 'pasien', 'pegawai')->select($fields)->findOrFail($id);
    }

    public function create(array $data)
    {
        return AntrianApotek::create($data);
    }

    public function update(int $id, array $data)
    {
        $antrianApotek = AntrianApotek::findOrFail($id);
        $antrianApotek->update($data);

        return $antrianApotek;
    }

    public function delete(int $id)
    {
        $antrianApotek = AntrianApotek::findOrFail($id);
        $antrianApotek->delete();
    }
}
