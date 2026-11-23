<?php

namespace App\Repositories\Interfaces;

interface PasienRepositoryInterface extends RepositoryInterface
{
    public function getAll(array $fields = ['*'], int $perPage = 15, $search = null);
}
