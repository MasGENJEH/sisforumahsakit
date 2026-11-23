<?php

namespace App\Services;

use App\Repositories\Interfaces\PasienRepositoryInterface;
use App\Services\Interfaces\PasienServiceInterface;

class PasienService extends BaseService implements PasienServiceInterface
{
    public function __construct(PasienRepositoryInterface $pasienRepository)
    {
        parent::__construct($pasienRepository);
    }

    public function getAll(array $fields = ['*'], int $perPage = 15, $search = null)
    {
        return $this->repository->getAll($fields, $perPage, $search);
    }
}
