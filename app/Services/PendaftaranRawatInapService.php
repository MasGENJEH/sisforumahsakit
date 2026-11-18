<?php

namespace App\Services;

use App\Repositories\Interfaces\PendaftaranRawatInapRepositoryInterface;
use App\Services\Interfaces\PendaftaranRawatInapServiceInterface;

class PendaftaranRawatInapService extends BaseService implements PendaftaranRawatInapServiceInterface
{
    public function __construct(PendaftaranRawatInapRepositoryInterface $pendaftaranRawatInapRepository)
    {
        parent::__construct($pendaftaranRawatInapRepository);
    }
}
