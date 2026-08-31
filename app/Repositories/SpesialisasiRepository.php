<?php

namespace App\Repositories;

use App\Models\Spesialisasi;

class SpesialisasiRepository
{
    public function getAll(array $fields, int $perPage)
    {
        return Spesialisasi::select($fields)->latest()->orderBy('id')->cursorPaginate($perPage);
    }

    public function getById(int $id, array $fields = ['*'])
    {
        return Spesialisasi::select($fields)->findOrFail($id);
    }

    public function create(array $data)
    {
        return Spesialisasi::create($data);
    }

    public function update(int $id, array $data)
    {
        $spesialisasi = Spesialisasi::findOrFail($id);

        $spesialisasi->update($data);

        return $spesialisasi;
    }

    public function delete(int $id)
    {
        $spesialisasi = Spesialisasi::findOrFail($id);
        $spesialisasi->delete();
    }
}
