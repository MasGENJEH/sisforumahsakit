<?php

namespace App\Repositories;

use App\Models\Pasien;
use App\Repositories\Interfaces\PasienRepositoryInterface;

class PasienRepository implements PasienRepositoryInterface
{
    public function getAll(array $fields, int $perPage)
    {
        return Pasien::select($fields)->latest()->orderBy('id')->cursorPaginate($perPage);
    }

    public function getById(int $id, array $fields = ['*'])
    {
        return Pasien::select($fields)->findOrFail($id);
    }

    public function create(array $data)
    {
        return Pasien::create($data);
    }

    public function update(int $id, array $data)
    {
        $pasien = Pasien::findOrFail($id);
        $pasien->update($data);

        return $pasien;
    }

    public function delete(int $id)
    {
        $pasien = Pasien::findOrFail($id);
        $pasien->delete();
    }
}
