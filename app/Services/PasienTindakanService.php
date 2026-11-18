<?php

namespace App\Services;

use App\Repositories\Interfaces\PasienTindakanRepositoryInterface;
use App\Services\Interfaces\PasienTindakanServiceInterface;

class PasienTindakanService extends BaseService implements PasienTindakanServiceInterface
{
    public function __construct(PasienTindakanRepositoryInterface $pasienTindakanRepository)
    {
        parent::__construct($pasienTindakanRepository);
    }
}
