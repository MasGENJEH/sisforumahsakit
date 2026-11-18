<?php

namespace App\Repositories;

use App\Models\PegawaiRuangan;
use App\Repositories\Interfaces\PegawaiRuanganRepositoryInterface;

class PegawaiRuanganRepository extends BaseRepository implements PegawaiRuanganRepositoryInterface
{
    public function __construct()
    {
        parent::__construct(new PegawaiRuangan());
    }

    public function getAll(array $fields = ['*'], int $perPage = 15)
    {
        return PegawaiRuangan::select($fields)->with('pegawai', 'ruangRawatInap')->latest()->orderBy('id')->cursorPaginate($perPage);
    }

    public function getById(int $id, array $fields = ['*'])
    {
        return PegawaiRuangan::select($fields)->with('pegawai', 'ruangRawatInap')->findOrFail($id);
    }
}
