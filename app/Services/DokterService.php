<?php

namespace App\Services;

use App\Repositories\Interfaces\DokterRepositoryInterface;
use App\Services\Interfaces\DokterServiceInterface;

class DokterService implements DokterServiceInterface
{
    private DokterRepositoryInterface $dokterRepository;

    public function __construct(DokterRepositoryInterface $dokterRepository)
    {
        $this->dokterRepository = $dokterRepository;
    }

    public function getAll(array $fields, int $perPage = 5)
    {
        return $this->dokterRepository->getAll($fields, $perPage);
    }

    public function getById(int $id, array $fields = ['*'])
    {
        return $this->dokterRepository->getById($id, $fields);
    }

    public function create(array $data)
    {
        return $this->dokterRepository->create($data);
    }

    public function update(int $id, array $data)
    {
        return $this->dokterRepository->update($id, $data);
    }

    public function delete(int $id)
    {
        return $this->dokterRepository->delete($id);
    }
}
