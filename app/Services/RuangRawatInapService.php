<?php

namespace App\Services;

use App\Helpers\RuangRawatInapHelper;
use App\Repositories\Interfaces\RuangRawatInapRepositoryInterface;
use App\Services\Interfaces\RuangRawatInapServiceInterface;

class RuangRawatInapService extends BaseService implements RuangRawatInapServiceInterface
{
    protected RuangRawatInapRepositoryInterface $ruangRawatInapRepository;

    public function __construct(RuangRawatInapRepositoryInterface $ruangRawatInapRepository)
    {
        parent::__construct($ruangRawatInapRepository);
        $this->ruangRawatInapRepository = $ruangRawatInapRepository;
    }

    public function getById(int|array $id, array|int $fields = ['*'])
    {
        if (is_array($id)) {
            // Supported legacy signature: getById(array $fields, int $id)
            return $this->ruangRawatInapRepository->getById((int) $fields, $id);
        }

        return $this->ruangRawatInapRepository->getById((int) $id, is_array($fields) ? $fields : ['*']);
    }

    public function create(array $data)
    {
        $kodeRuang = RuangRawatInapHelper::generateUniqueKodeRuangId($data['kelas'] ?? '');
        $data['kode_ruang'] = $kodeRuang;

        return $this->ruangRawatInapRepository->create($data);
    }

    public function update(int|array $id, array|int $data = [])
    {
        if (is_array($id)) {
            // Supported legacy signature: update(array $data, int $id)
            return $this->ruangRawatInapRepository->update((int) $data, $id);
        }

        return $this->ruangRawatInapRepository->update((int) $id, is_array($data) ? $data : []);
    }

    public function getSummaryByKelas()
    {
        return $this->ruangRawatInapRepository->getSummaryByKelas();
    }
}
