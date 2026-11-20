<?php

namespace App\Services;

use App\Helpers\AntrianHelper;
use App\Repositories\Interfaces\AntrianDokterRepositoryInterface;
use App\Services\Interfaces\AntrianDokterServiceInterface;

class AntrianDokterService extends BaseService implements AntrianDokterServiceInterface
{
    protected AntrianDokterRepositoryInterface $antrianDokterRepository;

    public function __construct(AntrianDokterRepositoryInterface $antrianDokterRepository)
    {
        parent::__construct($antrianDokterRepository);
        $this->antrianDokterRepository = $antrianDokterRepository;
    }

    public function getAll(array $fields = ['*'], int $perPage = 10, array $filters = [])
    {
        return $this->antrianDokterRepository->getAll($fields, $perPage, $filters);
    }

    public function create(array $data)
    {
        $antrianDokter = AntrianHelper::generateUniqueAntrianDokId();
        $data['no_antrian'] = $antrianDokter;

        return $this->antrianDokterRepository->create($data);
    }

    public function getDashboardDokterData(int $dokterId, ?string $date = null): array
    {
        return $this->antrianDokterRepository->getTodayQueueByDokter($dokterId, $date);
    }

    public function getDisplayPoliData(int $dokterId, ?string $date = null): array
    {
        return $this->antrianDokterRepository->getDisplayPoli($dokterId, $date);
    }

    public function getAllDisplayPoliData(?string $date = null): array
    {
        return $this->antrianDokterRepository->getAllDisplayPoli($date);
    }

    public function callPatient(int $id)
    {
        return $this->antrianDokterRepository->callPatient($id);
    }

    public function updateStatus(int $id, string $status)
    {
        return $this->antrianDokterRepository->updateStatus($id, $status);
    }
}
