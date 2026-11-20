<?php

namespace App\Repositories\Interfaces;

interface AntrianApotekRepositoryInterface extends RepositoryInterface
{
    public function getAll(array $fields = ['*'], int $perPage = 15, array $filters = []);
    public function getDisplayApotekData(?string $date = null): array;
}
