<?php

namespace App\Repositories;

use App\Models\ResepDetail;

class ResepDetailRepository
{
    public function getAll(array $fields, int $perPage)
    {
        return ResepDetail::select($fields)->with('resepObat', 'obat')->latest()->orderBy('id')->cursorPaginate($perPage);
    }

    public function getById(int $id, array $fields = ['*'])
    {
        return ResepDetail::select($fields)->with('resepObat', 'obat')->findOrFail($id);
    }

    public function create(array $data)
    {
        return ResepDetail::create($data);
    }

    public function update(int $id, array $data)
    {
        $resepDetail = ResepDetail::findOrFail($id);
        $resepDetail->update($data);

        return $resepDetail;
    }

    public function delete(int $id)
    {
        $resepDetail = ResepDetail::findOrFail($id);
        $resepDetail->delete();
    }
}
