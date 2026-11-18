<?php

namespace App\Services;

use App\Repositories\Interfaces\ResepDetailRepositoryInterface;
use App\Services\Interfaces\ResepDetailServiceInterface;

class ResepDetailService extends BaseService implements ResepDetailServiceInterface
{
    protected ResepDetailRepositoryInterface $resepDetailRepository;

    public function __construct(ResepDetailRepositoryInterface $resepDetailRepository)
    {
        parent::__construct($resepDetailRepository);
        $this->resepDetailRepository = $resepDetailRepository;
    }

    public function getAll(array $fields = ['*'], int $perPage = 15, array $filters = [])
    {
        return $this->resepDetailRepository->getAll($fields, $perPage, $filters);
    }
}
