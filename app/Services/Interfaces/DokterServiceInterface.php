<?php

namespace App\Services\Interfaces;

interface DokterServiceInterface extends ServiceInterface
{
    public function getAll(array $fields = ['*'], int $perPage = 15, $search = null);
}
