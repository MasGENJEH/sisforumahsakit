<?php

namespace App\Repositories;

use App\Models\RuangTindakan;
use App\Repositories\Interfaces\RuangTindakanRepositoryInterface;

class RuangTindakanRepository extends BaseRepository implements RuangTindakanRepositoryInterface
{
    public function __construct()
    {
        parent::__construct(new RuangTindakan());
    }

    public function getAll(array $fields = ['*'], int $perPage = 15)
    {
        return RuangTindakan::select($fields)->latest()->orderBy('id')->cursorPaginate($perPage);
    }
}
