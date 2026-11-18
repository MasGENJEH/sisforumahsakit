<?php

namespace App\Repositories;

use App\Models\Spesialisasi;
use App\Repositories\Interfaces\SpesialisasiRepositoryInterface;

class SpesialisasiRepository extends BaseRepository implements SpesialisasiRepositoryInterface
{
    public function __construct()
    {
        parent::__construct(new Spesialisasi());
    }

    public function getAll(array $fields = ['*'], int $perPage = 15)
    {
        return Spesialisasi::select($fields)->latest()->orderBy('id')->cursorPaginate($perPage);
    }
}
