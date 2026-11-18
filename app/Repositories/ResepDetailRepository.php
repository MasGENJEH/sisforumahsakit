<?php

namespace App\Repositories;

use App\Models\ResepDetail;
use App\Repositories\Interfaces\ResepDetailRepositoryInterface;

class ResepDetailRepository extends BaseRepository implements ResepDetailRepositoryInterface
{
    public function __construct()
    {
        parent::__construct(new ResepDetail());
    }

    public function getAll(array $fields = ['*'], int $perPage = 15, array $filters = [])
    {
        $query = ResepDetail::select($fields)->with('resepObat', 'obat');

        if (!empty($filters['resep_id'])) {
            $query->where('resep_id', $filters['resep_id']);
        }

        return $query->latest()->orderBy('id')->cursorPaginate($perPage);
    }

    public function getById(int $id, array $fields = ['*'])
    {
        return ResepDetail::select($fields)->with('resepObat', 'obat')->findOrFail($id);
    }
}
