<?php

namespace App\Repositories;

use App\Models\PasienTindakan;
use App\Repositories\Interfaces\PasienTindakanRepositoryInterface;

class PasienTindakanRepository implements PasienTindakanRepositoryInterface
{
    public function getAll(array $fields, int $perPage)
    {
        return PasienTindakan::with('antrianDokter', 'dokter')->select($fields)->latest()->orderBy('id')->cursorPaginate($perPage);
    }

    public function getById(int $id, array $fields = ['*'])
    {
        return PasienTindakan::with('antrianDokter', 'dokter')->select($fields)->findOrFail($id);
    }

    public function create(array $data)
    {
        return PasienTindakan::create($data);
    }

    public function update(int $id, array $data)
    {
        $pasienTindakan = PasienTindakan::findOrFail($id);
        $pasienTindakan->update($data);

        return $pasienTindakan;
    }

    public function delete(int $id)
    {
        $pasienTindakan = PasienTindakan::findOrFail($id);
        $pasienTindakan->delete();
    }
}
