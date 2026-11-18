<?php

namespace App\Repositories;

use App\Models\ResepObat;
use App\Repositories\Interfaces\ResepObatRepositoryInterface;

class ResepObatRepository extends BaseRepository implements ResepObatRepositoryInterface
{
    public function __construct()
    {
        parent::__construct(new ResepObat());
    }

    public function getAll(array $fields = ['*'], int $perPage = 15, array $filters = [])
    {
        $query = ResepObat::select($fields)->with(['antrianDokter.pasien', 'antrianDokter.dokter', 'resepDetails.obat']);

        if (!empty($filters['antrian_dokter_id'])) {
            $query->where('antrian_dokter_id', $filters['antrian_dokter_id']);
        }

        return $query->latest()->orderBy('id')->cursorPaginate($perPage);
    }

    public function getById(int $id, array $fields = ['*'])
    {
        return ResepObat::select($fields)->with(['antrianDokter', 'resepDetails.obat'])->findOrFail($id);
    }
}
