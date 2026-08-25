<?php

namespace App\Services;

use App\Repositories\PegawaiRepository;

class PegawaiService
{
    private PegawaiRepository $pegawaiRepository;

    public function __construct(PegawaiRepository $pegawaiRepository)
    {
        $this->pegawaiRepository = $pegawaiRepository;
    }

    public function getAll(array $fields, int $perPage)
    {
        return $this->pegawaiRepository->getAll($fields, $perPage);
    }

    public function getById(int $id, array $fields)
    {
        return $this->pegawaiRepository->getById($id, $fields);
    }

    public function create(array $data)
    {
        return $this->pegawaiRepository->create($data);
    }

    public function update(int $id, array $data)
    {
        return $this->pegawaiRepository->update($id, $data);
    }

    public function delete(int $id)
    {
        return $this->pegawaiRepository->delete($id);
    }
}
