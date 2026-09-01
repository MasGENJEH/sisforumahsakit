<?php

namespace App\Repositories;

use App\Models\ResepObat;

class ResepObatRepository
{
    public function getAll(array $fields, int $perPage)
    {
        return ResepObat::select($fields)->with(['antrianDokter', 'resepDetails.obat'])->latest()->orderBy('id')->cursorPaginate($perPage);
    }

    public function getById(int $id, array $fields = ['*'])
    {
        return ResepObat::select($fields)->with(['antrianDokter', 'resepDetails.obat'])->findOrFail($id);
    }

    public function create(array $data)
    {
        return ResepObat::create($data);
    }

    public function update(int $id, array $data)
    {
        $resepObat = ResepObat::findOrFail($id);
        $resepObat->update($data);

        return $resepObat;
    }

    public function delete(int $id)
    {
        $resepObat = ResepObat::findOrFail($id);
        $resepObat->delete();
    }
}
