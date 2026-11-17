<?php

namespace App\Services;

use App\Repositories\PendaftaranRawatInapRepository;

class PendaftaranRawatInapService
{
    private PendaftaranRawatInapRepository $pendaftaranRawatInapRepository;

    public function __construct(PendaftaranRawatInapRepository $pendaftaranRawatInapRepository)
    {
        $this->pendaftaranRawatInapRepository = $pendaftaranRawatInapRepository;
    }

    public function getAll(array $fields, int $perPage)
    {
        return $this->pendaftaranRawatInapRepository->getAll($fields, $perPage);
    }

    public function getById(int $id, array $fields)
    {
        return $this->pendaftaranRawatInapRepository->getById($id, $fields);
    }

    public function create(array $data)
    {
        return $this->pendaftaranRawatInapRepository->create($data);
    }

    public function update(int $id, array $data)
    {
        return $this->pendaftaranRawatInapRepository->update($id, $data);
    }

    public function delete(int $id)
    {
        return $this->pendaftaranRawatInapRepository->delete($id);
    }
}
