<?php

namespace App\Repositories;

use App\Models\Pasien;
use App\Repositories\Interfaces\PasienRepositoryInterface;

class PasienRepository extends BaseRepository implements PasienRepositoryInterface
{
    public function __construct()
    {
        parent::__construct(new Pasien());
    }

    public function getAll(array $fields = ['*'], int $perPage = 15)
    {
        return Pasien::select($fields)->latest()->orderBy('id')->cursorPaginate($perPage);
    }
}
