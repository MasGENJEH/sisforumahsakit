<?php

namespace App\Repositories\Interfaces;

interface RepositoryInterface
{
    public function getAll(array $fields = ['*'], int $perPage = 15);

    public function getById(int $id, array $fields = ['*']);

    public function create(array $data);

    public function update(int $id, array $data);

    public function delete(int $id);
}
