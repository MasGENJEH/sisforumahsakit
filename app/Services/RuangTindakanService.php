<?php

namespace App\Services;

use App\Helpers\RuangTindakanHelper;
use App\Repositories\RuangTindakanRepository;

class RuangTindakanService
{
    private RuangTindakanRepository $ruangTindakanRepository;

    public function __construct(RuangTindakanRepository $ruangTindakanRepository)
    {
        $this->ruangTindakanRepository = $ruangTindakanRepository;
    }

    public function getAll(array $fields, int $perPage)
    {
        return $this->ruangTindakanRepository->getAll($fields, $perPage);
    }

    public function getById(int $id, array $fields)
    {
        return $this->ruangTindakanRepository->getById($id, $fields);
    }

    public function create(array $data)
    {
        $kodeRuang = RuangTindakanHelper::generateUniqueKodeRuangId();

        $data['kode_ruang'] = $kodeRuang;

        return $this->ruangTindakanRepository->create($data);
    }

    public function update(int $id, array $data)
    {
        return $this->ruangTindakanRepository->update($id, $data);
    }

    public function delete(int $id)
    {
        return $this->ruangTindakanRepository->delete($id);
    }
}
