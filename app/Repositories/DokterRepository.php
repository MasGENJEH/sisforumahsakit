<?php

namespace App\Repositories;

use App\Models\Dokter;
use App\Repositories\Interfaces\DokterRepositoryInterface;

class DokterRepository implements DokterRepositoryInterface
{
    public function getAll(array $fields, int $perPage)
    {
        return Dokter::with('spesialisasi')->select($fields)->latest()->orderBy('id')->cursorPaginate($perPage);
    }

    public function getById(int $id, array $fields = ['*'])
    {
        return Dokter::with('spesialisasi')->select($fields)->findOrFail($id);
    }

    public function create(array $data)
    {
        return Dokter::create($data);
    }

    public function update(int $id, array $data)
    {
        $dokter = Dokter::findOrFail($id);
        $dokter->update($data);

        return $dokter;
    }

    public function delete(int $id)
    {
        $dokter = Dokter::findOrFail($id);
        $dokter->delete();
    }
}
