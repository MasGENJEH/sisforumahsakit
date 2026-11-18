<?php

namespace App\Services;

use App\Repositories\Interfaces\PegawaiRepositoryInterface;
use App\Services\Interfaces\PegawaiServiceInterface;

class PegawaiService extends BaseService implements PegawaiServiceInterface
{
    public function __construct(PegawaiRepositoryInterface $pegawaiRepository)
    {
        parent::__construct($pegawaiRepository);
    }
}
