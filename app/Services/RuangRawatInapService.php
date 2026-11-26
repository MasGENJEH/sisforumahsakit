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

    public function getById(int $id, array $fields = ['*'])
    {
        return $this->ruangRawatInapRepository->getById((int) $id, $fields);
    }

    public function create(array $data)
    {
        $kodeRuang = RuangRawatInapHelper::generateUniqueKodeRuangId($data['kelas'] ?? '');
        $data['kode_ruang'] = $kodeRuang;

        return $this->ruangRawatInapRepository->create($data);
    }

    public function update(int $id, array $data)
    {
        return $this->ruangRawatInapRepository->update((int) $id, $data);
    }

    public function getSummaryByKelas()
    {
        return $this->ruangRawatInapRepository->getSummaryByKelas();
    }
}
