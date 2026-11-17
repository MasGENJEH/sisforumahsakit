<?php

namespace App\Repositories\Interfaces;

interface AntrianDokterRepositoryInterface
{
    public function getAll(array $fields, int $perPage, array $filters = []);

    public function getById(int $id, array $fields = ['*']);

    public function create(array $data);

    public function update(int $id, array $data);

    public function delete(int $id);
}