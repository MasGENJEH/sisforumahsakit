<?php

namespace App\Repositories;

use App\Models\PendaftaranRawatInap;
use App\Repositories\Interfaces\PendaftaranRawatInapRepositoryInterface;

class PendaftaranRawatInapRepository extends BaseRepository implements PendaftaranRawatInapRepositoryInterface
{
    public function __construct()
    {
        parent::__construct(new PendaftaranRawatInap());
    }

    public function getAll(array $fields = ['*'], int $perPage = 15, ?string $status = null)
    {
        $query = PendaftaranRawatInap::select($fields)->with('pasien', 'ruangRawatInap', 'dokterPj')->latest()->orderBy('id');

        if (!empty($status)) {
            $query->where('status', $status);
        }

        return $query->paginate($perPage);
    }

    public function getById(int $id, array $fields = ['*'])
    {
        return PendaftaranRawatInap::select($fields)->with('pasien', 'ruangRawatInap', 'dokterPj')->findOrFail($id);
    }
}
