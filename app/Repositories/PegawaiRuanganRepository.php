<?php

namespace App\Repositories;

use App\Models\PegawaiRuangan;

class PegawaiRuanganRepository
{
    public function getAll(array $fields, int $perPage)
    {
        return PegawaiRuangan::select($fields)->with('pegawai', 'ruangRawatInap')->latest()->orderBy('id')->cursorPaginate($perPage);
    }

    public function getById(int $id, array $fields = ['*'])
    {
        return PegawaiRuangan::select($fields)->with('pegawai', 'ruangRawatInap')->findOrFail($id);
    }

    public function create(array $data)
    {
        return PegawaiRuangan::create($data);
    }

    public function update(int $id, array $data)
    {
        $pegawaiRuangan = PegawaiRuangan::findOrFail($id);
        $pegawaiRuangan->update($data);

        return $pegawaiRuangan;
    }

    public function delete(int $id)
    {
        $pegawaiRuangan = PegawaiRuangan::findOrFail($id);
        $pegawaiRuangan->delete();
    }
}
