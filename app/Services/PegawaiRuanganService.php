<?php

namespace App\Services;

use App\Repositories\PegawaiRuanganRepository;

class PegawaiRuanganService
{
    private PegawaiRuanganRepository $pegawaiRuanganRepository;

    public function __construct(PegawaiRuanganRepository $pegawaiRuanganRepository)
    {
        $this->pegawaiRuanganRepository = $pegawaiRuanganRepository;
    }

    public function getAll(array $fields, int $perPage)
    {
        return $this->pegawaiRuanganRepository->getAll($fields, $perPage);
    }

    public function getById(int $id, array $fields)
    {
        return $this->pegawaiRuanganRepository->getById($id, $fields);
    }

    public function create(array $data)
    {
        return $this->pegawaiRuanganRepository->create($data);
    }

    public function update(int $id, array $data)
    {
        return $this->pegawaiRuanganRepository->update($id, $data);
    }

    public function delete(int $id)
    {
        return $this->pegawaiRuanganRepository->delete($id);
    }
}
