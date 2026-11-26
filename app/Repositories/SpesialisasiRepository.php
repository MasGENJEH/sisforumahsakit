<?php

namespace App\Repositories;

use App\Models\Spesialisasi;
use App\Repositories\Interfaces\SpesialisasiRepositoryInterface;

class SpesialisasiRepository extends BaseRepository implements SpesialisasiRepositoryInterface
{
    public function __construct()
    {
        parent::__construct(new Spesialisasi());
    }
}
