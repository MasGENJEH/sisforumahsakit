<?php

namespace App\Services;

use App\Repositories\Interfaces\PegawaiRuanganRepositoryInterface;
use App\Services\Interfaces\PegawaiRuanganServiceInterface;

class PegawaiRuanganService extends BaseService implements PegawaiRuanganServiceInterface
{
    public function __construct(PegawaiRuanganRepositoryInterface $pegawaiRuanganRepository)
    {
        parent::__construct($pegawaiRuanganRepository);
    }
}
