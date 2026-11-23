<?php

namespace App\Services\Interfaces;

interface PasienServiceInterface extends ServiceInterface
{
    public function getAll(array $fields = ['*'], int $perPage = 15, $search = null);
}
