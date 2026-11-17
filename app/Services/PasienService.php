<?php

namespace App\Services;

use App\Repositories\Interfaces\PasienRepositoryInterface;
use App\Services\Interfaces\PasienServiceInterface;

class PasienService implements PasienServiceInterface
{
    private PasienRepositoryInterface $pasienRepository;

    public function __construct(PasienRepositoryInterface $pasienRepository)
    {
        $this->pasienRepository = $pasienRepository;
    }

    public function getAll(array $fields, int $perPage)
    {
        return $this->pasienRepository->getAll($fields, $perPage);
    }

    public function getById(int $id, array $fields = ['*'])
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
