<?php

namespace App\Repositories;

use App\Models\AntrianApotek;

class AntrianApotekRepository
{
    public function getAll(array $fields, int $perPage)
    {
        return AntrianApotek::with('resepObat', 'pasien', 'pegawai')->select($fields)->latest()->orderBy('id')->cursorPaginate($perPage);
    }

    public function getById(int $id, array $fields)
    {
        return AntrianApotek::with('resepObat', 'pasien', 'pegawai')->select($fields)->findOrFail($id);
    }

    public function create(array $data)
    {
        return AntrianApotek::create($data);
    }

    public function update(int $id, array $data)
    {
        $antrianApotek = AntrianApotek::findOrFail($id);
        $antrianApotek->update($data);

        return $antrianApotek;
    }

    public function delete(int $id)
    {
        $antrianApotek = AntrianApotek::findOrFail($id);
        $antrianApotek->delete();
    }
}
