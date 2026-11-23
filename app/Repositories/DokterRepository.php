<?php

namespace App\Repositories;

use App\Models\Dokter;
use App\Repositories\Interfaces\DokterRepositoryInterface;

class DokterRepository extends BaseRepository implements DokterRepositoryInterface
{
    public function __construct()
    {
        parent::__construct(new Dokter());
    }

    public function getAll(array $fields = ['*'], int $perPage = 15, $search = null)
    {
        $query = Dokter::with('spesialisasi')->select($fields);

        if ($search && is_string($search)) {
            $query->where(function ($q) use ($search) {
                $q->where('nama', 'like', "%{$search}%")
                  ->orWhereHas('spesialisasi', function ($qs) use ($search) {
                      $qs->where('nama_spesialisasi', 'like', "%{$search}%");
                  });
            });
        }

        return $query->latest('id')->paginate($perPage);
    }

    public function getById(int $id, array $fields = ['*'])
    {
        return Dokter::with('spesialisasi')->select($fields)->findOrFail($id);
    }
}
