<?php

namespace App\Services;

use App\Helpers\ObatHelper;
use App\Repositories\Interfaces\ObatRepositoryInterface;
use App\Services\Interfaces\ObatServiceInterface;

class ObatService extends BaseService implements ObatServiceInterface
{
    protected ObatRepositoryInterface $obatRepository;

    public function __construct(ObatRepositoryInterface $obatRepository)
    {
        parent::__construct($obatRepository);
        $this->obatRepository = $obatRepository;
    }

    public function create(array $data)
    {
        $kodeObat = ObatHelper::generateUniqueKodeObtId();
        $data['kode_obat'] = $kodeObat;

        return $this->obatRepository->create($data);
    }
}
