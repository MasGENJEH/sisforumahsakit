<?php

namespace App\Services;

use App\Repositories\Interfaces\PasienTindakanRepositoryInterface;
use App\Services\Interfaces\PasienTindakanServiceInterface;

class PasienTindakanService implements PasienTindakanServiceInterface
{
    private PasienTindakanRepositoryInterface $pasienTindakanRepository;

    public function __construct(PasienTindakanRepositoryInterface $pasienTindakanRepository)
    {
        $this->pasienTindakanRepository = $pasienTindakanRepository;
    }

    public function getAll(array $fields, int $perPage)
    {
        return $this->pasienTindakanRepository->getAll($fields, $perPage);
    }

    public function getById(int $id, array $fields = ['*'])
    {
        return $this->pasienTindakanRepository->getById($id, $fields);
    }

    public function create(array $data)
    {
        return $this->pasienTindakanRepository->create($data);
    }

    public function update(int $id, array $data)
    {
        return $this->pasienTindakanRepository->update($id, $data);
    }

    public function delete(int $id)
    {
        return $this->pasienTindakanRepository->delete($id);
    }
}
