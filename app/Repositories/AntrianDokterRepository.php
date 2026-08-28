<?php

namespace App\Repositories;

use App\Models\AntrianDokter;

class AntrianDokterRepository
{
    public function getAll(array $fields, int $perPage)
    {
        return AntrianDokter::with('dokter', 'pasien')->select($fields)->latest()->orderBy('id')->cursorPaginate($perPage);
    }

    public function getById(int $id, array $fields)
    {
        return AntrianDokter::with('dokter', 'pasien')->select($fields)->findOrFail($id);
    }

    public function create(array $data)
    {
        return AntrianDokter::create($data);
    }

    public function update(int $id, array $data)
    {
        $antrianDokter = AntrianDokter::findOrFail($id);
        $antrianDokter->update($data);

        return $antrianDokter;
    }

    public function delete(int $id)
    {
        $antrianDokter = AntrianDokter::findOrFail($id);
        $antrianDokter->delete();
    }
}
