<?php

namespace App\Services;

use App\Helpers\AntrianHelper;
use App\Repositories\Interfaces\AntrianApotekRepositoryInterface;
use App\Services\Interfaces\AntrianApotekServiceInterface;

class AntrianApotekService extends BaseService implements AntrianApotekServiceInterface
{
    protected AntrianApotekRepositoryInterface $antrianApotekRepository;

    public function __construct(AntrianApotekRepositoryInterface $antrianApotekRepository)
    {
        parent::__construct($antrianApotekRepository);
        $this->antrianApotekRepository = $antrianApotekRepository;
    }

    public function getAll(array $fields = ['*'], int $perPage = 10, array $filters = [])
    {
        return $this->antrianApotekRepository->getAll($fields, $perPage, $filters);
    }

    public function create(array $data)
    {
        $antrianApotek = AntrianHelper::generateUniqueAntrianAptId();
        $data['no_antrian_apotek'] = $antrianApotek;

        return $this->antrianApotekRepository->create($data);
    }

    public function getDisplayApotekData(?string $date = null): array
    {
        return $this->antrianApotekRepository->getDisplayApotekData($date);
    }
}
