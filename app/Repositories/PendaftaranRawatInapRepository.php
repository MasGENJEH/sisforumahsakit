<?php

namespace App\Repositories;

use App\Models\PendaftaranRawatInap;

class PendaftaranRawatInapRepository
{
    public function getAll(array $fields, int $perPage)
    {
        return PendaftaranRawatInap::select($fields)->with('pasien', 'ruangRawatInap')->latest()->orderBy('id')->cursorPaginate($perPage);
    }

    public function getById(int $id, array $fields = ['*'])
    {
        return PendaftaranRawatInap::select($fields)->with('pasien', 'ruangRawatInap')->findOrFail($id);
    }

    public function create(array $data)
    {
        return PendaftaranRawatInap::create($data);
    }

    public function update(int $id, array $data)
    {
        $pegawaiRuangan = PendaftaranRawatInap::findOrFail($id);
        $pegawaiRuangan->update($data);

        return $pegawaiRuangan;
    }

    public function delete(int $id)
    {
        $pegawaiRuangan = PendaftaranRawatInap::findOrFail($id);
        $pegawaiRuangan->delete();
    }
}
