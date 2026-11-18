<?php

namespace App\Services\Interfaces;

interface AntrianApotekServiceInterface extends ServiceInterface
{
    public function getAll(array $fields = ['*'], int $perPage = 15, array $filters = []);
}
