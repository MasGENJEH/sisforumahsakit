<?php

namespace App\Repositories;

use App\Models\ResepObat;

class ResepObatRepository
{
    public function getAll(array $fields, int $perPage, array $filters = [])
    {
        $query = ResepObat::select($fields)->with(['antrianDokter.pasien', 'antrianDokter.dokter', 'resepDetails.obat']);

        if (!empty($filters['antrian_dokter_id'])) {
            $query->where('antrian_dokter_id', $filters['antrian_dokter_id']);
        }

        return $query->latest()->orderBy('id')->cursorPaginate($perPage);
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
