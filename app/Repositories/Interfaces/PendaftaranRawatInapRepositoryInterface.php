<?php

namespace App\Repositories\Interfaces;

interface PendaftaranRawatInapRepositoryInterface extends RepositoryInterface
{
    public function getAll(array $fields = ['*'], int $perPage = 15, ?string $status = null);
}
