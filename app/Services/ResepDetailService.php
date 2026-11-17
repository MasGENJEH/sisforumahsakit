<?php

namespace App\Services;

use App\Repositories\ResepDetailRepository;

class ResepDetailService
{
    private ResepDetailRepository $resepDetailRepository;

    /**
     * Create a new class instance.
     */
    public function __construct(ResepDetailRepository $resepDetailRepository)
    {
        $this->resepDetailRepository = $resepDetailRepository;
    }

    public function getAll(array $fields, int $perPage = 5, array $filters = [])
    {
        return $this->resepDetailRepository->getAll($fields, $perPage, $filters);
    }

    public function getById(int $id, array $fields)
    {
        return $this->resepDetailRepository->getById($id, $fields);
    }

    public function create(array $data)
    {
        return $this->resepDetailRepository->create($data);
    }

    public function update(int $id, array $data)
    {
        return $this->resepDetailRepository->update($id, $data);
    }

    public function delete(int $id)
    {
        return $this->resepDetailRepository->delete($id);
    }
}
