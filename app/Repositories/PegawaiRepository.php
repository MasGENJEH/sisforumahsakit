<?php

namespace App\Repositories;

use App\Models\Pegawai;

class PegawaiRepository
{
    public function getAll(array $fields, int $perPage)
    {
        return Pegawai::select($fields)->latest()->orderBy('id')->cursorPaginate($perPage);
    }

    public function getById(int $id, array $fields = ['*'])
    {
        return Pegawai::select($fields)->findOrFail($id);
    }

    public function create(array $data)
    {
        return Pegawai::create($data);
    }

    public function update(int $id, array $data)
    {
        $pegawai = Pegawai::findOrFail($id);
        $pegawai->update($data);

        return $pegawai;
    }

    public function delete(int $id)
    {
        $pegawai = Pegawai::findOrFail($id);
        $pegawai->delete();
    }
}
