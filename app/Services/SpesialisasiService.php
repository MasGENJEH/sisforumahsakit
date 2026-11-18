<?php

namespace App\Services;

use App\Helpers\SpesialisasiHelper;
use App\Repositories\Interfaces\SpesialisasiRepositoryInterface;
use App\Services\Interfaces\SpesialisasiServiceInterface;

class SpesialisasiService extends BaseService implements SpesialisasiServiceInterface
{
    protected SpesialisasiRepositoryInterface $spesialisasiRepository;

    public function __construct(SpesialisasiRepositoryInterface $spesialisasiRepository)
    {
        parent::__construct($spesialisasiRepository);
        $this->spesialisasiRepository = $spesialisasiRepository;
    }

    public function create(array $data)
    {
        if (empty($data['kode_spesialisasi'])) {
            $data['kode_spesialisasi'] = SpesialisasiHelper::generateUniqueKodeSpesialisasi();
        }

        return $this->spesialisasiRepository->create($data);
    }
}
