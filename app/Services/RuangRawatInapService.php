<?php

namespace App\Services;

use App\Helpers\RuangRawatInapHelper;
use App\Repositories\RuangRawatInapRepository;

class RuangRawatInapService
{
    private RuangRawatInapRepository $ruangRawatInapRepository;

    public function __construct(RuangRawatInapRepository $ruangRawatInapRepository)
    {
        $this->ruangRawatInapRepository = $ruangRawatInapRepository;
    }

    public function getAll(array $fields, int $perPage)
    {
        return $this->ruangRawatInapRepository->getAll($fields, $perPage);
    }

    public function getById(array $fields, int $id)
    {
        return $this->ruangRawatInapRepository->getById($id, $fields);
    }

    public function create(array $data)
    {
        // Ambil 'kelas' dari input payload JSON.
        // Jika tidak ada 'kelas', gunakan string kosong atau default agar tidak error.
        $kodeRuang = RuangRawatInapHelper::generateUniqueKodeRuangId($data['kelas'] ?? '');

        $data['kode_ruang'] = $kodeRuang;

        return $this->ruangRawatInapRepository->create($data);
    }

    public function update(array $data, int $id)
    {
        return $this->ruangRawatInapRepository->update($id, $data);
    }

    public function delete(int $id)
    {
        return $this->ruangRawatInapRepository->delete($id);
    }
}
