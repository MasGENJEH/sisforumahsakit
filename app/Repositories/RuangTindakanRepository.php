<?php

namespace App\Repositories;

use App\Models\RuangTindakan;
use App\Repositories\Interfaces\RuangTindakanRepositoryInterface;

class RuangTindakanRepository extends BaseRepository implements RuangTindakanRepositoryInterface
{
    public function __construct()
    {
        parent::__construct(new RuangTindakan());
    }
}
