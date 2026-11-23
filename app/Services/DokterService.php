<?php

namespace App\Services;

use App\Repositories\Interfaces\DokterRepositoryInterface;
use App\Services\Interfaces\DokterServiceInterface;

class DokterService extends BaseService implements DokterServiceInterface
{
    public function __construct(DokterRepositoryInterface $dokterRepository)
    {
        parent::__construct($dokterRepository);
    }

    public function getAll(array $fields = ['*'], int $perPage = 15, $search = null)
    {
        return $this->repository->getAll($fields, $perPage, $search);
    }
}
