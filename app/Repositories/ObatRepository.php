<?php

namespace App\Repositories;

use App\Models\Obat;
use App\Repositories\Interfaces\ObatRepositoryInterface;

class ObatRepository extends BaseRepository implements ObatRepositoryInterface
{
    public function __construct()
    {
        parent::__construct(new Obat());
    }

    public function getAll(array $fields = ['*'], int $perPage = 15)
    {
        return Obat::select($fields)->latest()->orderBy('id')->cursorPaginate($perPage);
    }
}
