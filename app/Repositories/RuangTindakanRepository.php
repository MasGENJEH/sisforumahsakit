<?php

namespace App\Repositories;

use App\Models\RuangTindakan;

class RuangTindakanRepository
{
    public function getAll(array $fields, int $perPage)
    {
        return RuangTindakan::select($fields)->latest()->orderBy('id')->cursorPaginate($perPage);
    }

    public function getById(int $id, array $fields = ['*'])
    {
        return RuangTindakan::select($fields)->findOrFail($id);
    }

    public function create(array $data)
    {
        return RuangTindakan::create($data);
    }

    public function createMany(array $data)
    {
        RuangTindakan::insert($data);

        return $data;
    }

    public function update(int $id, array $data)
    {
        $ruangRawatInap = RuangTindakan::findOrFail($id);
        $ruangRawatInap->update($data);

        return $ruangRawatInap;
    }

    public function delete(int $id)
    {
        $ruangRawatInap = RuangTindakan::findOrFail($id);
        $ruangRawatInap->delete();
    }
}
