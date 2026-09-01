<?php

namespace App\Services;

use App\Helpers\SpesialisasiHelper;
use App\Repositories\SpesialisasiRepository;

class SpesialisasiService
{
    private SpesialisasiRepository $spesialisasiRepository;

    public function __construct(SpesialisasiRepository $spesialisasiRepository)
    {
        $this->spesialisasiRepository = $spesialisasiRepository;
    }

    public function getAll(array $fields, int $perPage = 5)
    {
        return $this->spesialisasiRepository->getAll($fields, $perPage);
    }

    public function getById(int $id, array $fields)
    {
        return $this->spesialisasiRepository->getById($id, $fields);
    }

    public function create(array $data)
    {
        if (empty($data['kode_spesialisasi'])) {
            $data['kode_spesialisasi'] = SpesialisasiHelper::generateUniqueKodeSpesialisasi();
        }

        return $this->spesialisasiRepository->create($data);
    }

    public function update(int $id, array $data)
    {
        return $this->spesialisasiRepository->update($id, $data);
    }

    public function delete(int $id)
    {
        return $this->spesialisasiRepository->delete($id);
    }
}
