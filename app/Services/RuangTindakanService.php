<?php

namespace App\Services;

use App\Helpers\RuangTindakanHelper;
use App\Repositories\Interfaces\RuangTindakanRepositoryInterface;
use App\Services\Interfaces\RuangTindakanServiceInterface;

class RuangTindakanService extends BaseService implements RuangTindakanServiceInterface
{
    protected RuangTindakanRepositoryInterface $ruangTindakanRepository;

    public function __construct(RuangTindakanRepositoryInterface $ruangTindakanRepository)
    {
        parent::__construct($ruangTindakanRepository);
        $this->ruangTindakanRepository = $ruangTindakanRepository;
    }

    public function create(array $data)
    {
        $kodeRuang = RuangTindakanHelper::generateUniqueKodeRuangId();
        $data['kode_ruang'] = $kodeRuang;

        return $this->ruangTindakanRepository->create($data);
    }
}
