<?php

namespace App\Repositories;

use App\Models\PasienTindakan;
use App\Repositories\Interfaces\PasienTindakanRepositoryInterface;

class PasienTindakanRepository extends BaseRepository implements PasienTindakanRepositoryInterface
{
    public function __construct()
    {
        parent::__construct(new PasienTindakan());
    }

    public function getAll(array $fields = ['*'], int $perPage = 15)
    {
        return PasienTindakan::with('antrianDokter', 'dokter')->select($fields)->latest()->orderBy('id')->cursorPaginate($perPage);
    }

    public function getById(int $id, array $fields = ['*'])
    {
        return PasienTindakan::with('antrianDokter', 'dokter')->select($fields)->findOrFail($id);
    }
}
