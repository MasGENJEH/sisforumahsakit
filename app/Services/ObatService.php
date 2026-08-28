<?php

namespace App\Services;

use App\Repositories\ObatRepository;

class ObatService
{
    private ObatRepository $obatRepository;

    public function __construct(ObatRepository $obatRepository)
    {
        $this->obatRepository = $obatRepository;
    }

    public function getAll(array $fields, int $perPage = 5)
    {
        return $this->obatRepository->getAll($fields, $perPage);
    }

    public function getById(int $id, array $fields)
    {
        return $this->obatRepository->getById($id, $fields);
    }

    public function create(array $data)
    {
        return $this->obatRepository->create($data);
    }

    public function update(int $id, array $data)
    {
        return $this->obatRepository->update($id, $data);
    }

    public function delete(int $id)
    {
        return $this->obatRepository->delete($id);
    }
}
