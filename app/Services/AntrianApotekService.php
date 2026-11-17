<?php

namespace App\Services;

use App\Helpers\AntrianHelper;
use App\Repositories\AntrianApotekRepository;

class AntrianApotekService
{
    private AntrianApotekRepository $antrianApotekRepository;

    public function __construct(AntrianApotekRepository $antrianApotekRepository)
    {
        $this->antrianApotekRepository = $antrianApotekRepository;
    }

    public function getAll(array $fields, int $perPage = 10, array $filters = [])
    {
        return $this->antrianApotekRepository->getAll($fields, $perPage, $filters);
    }

    public function getById(int $id, array $fields)
    {
        return $this->antrianApotekRepository->getById($id, $fields);
    }

    public function create(array $data)
    {
        $antrianApotek = AntrianHelper::generateUniqueAntrianAptId();

        $data['no_antrian_apotek'] = $antrianApotek;

        return $this->antrianApotekRepository->create($data);
    }

    public function update(int $id, array $data)
    {
        return $this->antrianApotekRepository->update($id, $data);
    }

    public function delete(int $id)
    {
        return $this->antrianApotekRepository->delete($id);
    }
}
