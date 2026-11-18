<?php

namespace App\Repositories;

use App\Models\Dokter;
use App\Repositories\Interfaces\DokterRepositoryInterface;

class DokterRepository extends BaseRepository implements DokterRepositoryInterface
{
    public function __construct()
    {
        parent::__construct(new Dokter());
    }

    public function getAll(array $fields = ['*'], int $perPage = 15)
    {
        return Dokter::with('spesialisasi')->select($fields)->latest()->orderBy('id')->cursorPaginate($perPage);
    }

    public function getById(int $id, array $fields = ['*'])
    {
        return Dokter::with('spesialisasi')->select($fields)->findOrFail($id);
    }
}
