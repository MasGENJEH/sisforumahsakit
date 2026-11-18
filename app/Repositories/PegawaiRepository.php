<?php

namespace App\Repositories;

use App\Models\Pegawai;
use App\Repositories\Interfaces\PegawaiRepositoryInterface;

class PegawaiRepository extends BaseRepository implements PegawaiRepositoryInterface
{
    public function __construct()
    {
        parent::__construct(new Pegawai());
    }

    public function getAll(array $fields = ['*'], int $perPage = 15)
    {
        return Pegawai::select($fields)->latest()->orderBy('id')->cursorPaginate($perPage);
    }
}
