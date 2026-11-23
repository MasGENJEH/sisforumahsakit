<?php

namespace App\Repositories;

use App\Models\Pasien;
use App\Repositories\Interfaces\PasienRepositoryInterface;

class PasienRepository extends BaseRepository implements PasienRepositoryInterface
{
    public function __construct()
    {
        parent::__construct(new Pasien());
    }

    public function getAll(array $fields = ['*'], int $perPage = 15, $search = null)
    {
        $query = Pasien::select($fields);

        if ($search && is_string($search)) {
            $query->where(function ($q) use ($search) {
                $q->where('nama', 'like', "%{$search}%")
                  ->orWhere('no_rm', 'like', "%{$search}%")
                  ->orWhere('nik', 'like', "%{$search}%");
            });
        }

        return $query->latest('id')->paginate($perPage);
    }
}
