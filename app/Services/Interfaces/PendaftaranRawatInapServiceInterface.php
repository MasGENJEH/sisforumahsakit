<?php

namespace App\Services\Interfaces;

interface PendaftaranRawatInapServiceInterface extends ServiceInterface
{
    public function getAll(array $fields = ['*'], int $perPage = 15, ?string $status = null);
}
