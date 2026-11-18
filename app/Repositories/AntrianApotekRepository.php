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

    public function getById(int $id, array $fields = ['*'])
    {
        return AntrianApotek::with('resepObat', 'pasien', 'pegawai')->select($fields)->findOrFail($id);
    }
}
