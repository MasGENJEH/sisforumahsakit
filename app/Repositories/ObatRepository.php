<?php

namespace App\Repositories;

use App\Models\Obat;

class ObatRepository
{
    public function getAll(array $fields, int $perPage)
    {
        return Obat::select($fields)->latest()->orderBy('id')->cursorPaginate($perPage);
    }

    public function getById(int $id, array $fields = ['*'])
    {
        return Obat::select($fields)->findOrFail($id);
    }

    public function create(array $data)
    {
        return Obat::create($data);
    }

    public function update(int $id, array $data)
    {
        $obat = Obat::findOrFail($id);

        $obat->update($data);

        return $obat;
    }

    public function delete(int $id)
    {
        $obat = Obat::findOrFail($id);
        $obat->delete();
    }
}
