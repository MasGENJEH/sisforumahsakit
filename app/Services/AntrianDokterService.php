<?php

namespace App\Services;

use App\Helpers\AntrianHelper;
use App\Repositories\AntrianDokterRepository;

class AntrianDokterService
{
    private AntrianDokterRepository $antrianDokterRepository;

    public function __construct(AntrianDokterRepository $antrianDokterRepository)
    {
        $this->antrianDokterRepository = $antrianDokterRepository;
    }

    public function getAll(array $fields, int $perPage = 10, array $filters = [])
    {
        return $this->antrianDokterRepository->getAll($fields, $perPage, $filters);
    }

    public function getById(int $id, array $fields)
    {
        return $this->antrianDokterRepository->getById($id, $fields);
    }

    public function create(array $data)
    {
        $antrianDokter = AntrianHelper::generateUniqueAntrianDokId();

        $data['no_antrian'] = $antrianDokter;

        return $this->antrianDokterRepository->create($data);
    }

    public function update(int $id, array $data)
    {
        return $this->antrianDokterRepository->update($id, $data);
    }

    public function delete(int $id)
    {
        return $this->antrianDokterRepository->delete($id);
    }
}
