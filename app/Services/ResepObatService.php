<?php

namespace App\Services;

use App\Repositories\ResepObatRepository;

class ResepObatService
{
    private ResepObatRepository $resepObatRepository;

    public function __construct(ResepObatRepository $resepObatRepository)
    {
        $this->resepObatRepository = $resepObatRepository;
    }

    public function getAll(array $fields, int $perPage = 5)
    {
        return $this->resepObatRepository->getAll($fields, $perPage);
    }

    public function getById(int $id, array $fields)
    {
        return $this->resepObatRepository->getById($id, $fields);
    }

    public function create(array $data)
    {
        // $kodeResepObat = ResepObatHelper::generateUniqueKodeObtId();

        // $data['kode_obat'] = $kodeResepObat;

        return $this->resepObatRepository->create($data);
    }

    public function update(int $id, array $data)
    {
        return $this->resepObatRepository->update($id, $data);
    }

    public function delete(int $id)
    {
        return $this->resepObatRepository->delete($id);
    }
}
