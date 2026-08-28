<?php

namespace App\Repositories;

use App\Models\RuangRawatInap;

class RuangRawatInapRepository
{
    public function getAll(array $fields, int $perPage)
    {
        return RuangRawatInap::select($fields)->latest()->orderBy('id')->cursorPaginate($perPage);
    }

    public function getById(int $id, array $fields = ['*'])
    {
        return RuangRawatInap::select($fields)->findOrFail($id);
    }

    public function create(array $data)
    {
        return RuangRawatInap::create($data);
    }

    public function createMany(array $data)
    {
        RuangRawatInap::insert($data);
        return $data;
    }

    public function update(int $id, array $data)
    {
        $ruangRawatInap = RuangRawatInap::findOrFail($id);
        $ruangRawatInap->update($data);

        return $ruangRawatInap;
    }

    public function delete(int $id)
    {
        $ruangRawatInap = RuangRawatInap::findOrFail($id);
        $ruangRawatInap->delete();
    }
}
