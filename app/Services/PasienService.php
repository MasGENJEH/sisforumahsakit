<?php

namespace App\Services;

use App\Repositories\PasienRepository;

class PasienService
{
    private PasienRepository $pasienRepository;

    public function __construct(PasienRepository $pasienRepository)
    {
        $this->pasienRepository = $pasienRepository;
    }

    public function getAll(array $fields, int $perPage)
    {
        return $this->pasienRepository->getAll($fields, $perPage);
    }

    public function getById(int $id, array $fields)
    {
        return $this->pasienRepository->getById($id, $fields);
    }

    public function create(array $data)
    {
        return $this->pasienRepository->create($data);
    }

    public function update(int $id, array $data)
    {
        return $this->pasienRepository->update($id, $data);
    }

    public function delete(int $id)
    {
        return $this->pasienRepository->delete($id);
    }
}
