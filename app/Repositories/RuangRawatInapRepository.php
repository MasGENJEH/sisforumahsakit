<?php

namespace App\Repositories;

use App\Models\RuangRawatInap;
use App\Repositories\Interfaces\RuangRawatInapRepositoryInterface;

class RuangRawatInapRepository extends BaseRepository implements RuangRawatInapRepositoryInterface
{
    public function __construct()
    {
        parent::__construct(new RuangRawatInap());
    }

    public function getAll(array $fields = ['*'], int $perPage = 15)
    {
        return RuangRawatInap::select($fields)->latest()->orderBy('id')->cursorPaginate($perPage);
    }
}
