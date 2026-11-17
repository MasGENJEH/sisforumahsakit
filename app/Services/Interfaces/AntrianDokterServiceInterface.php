<?php

namespace App\Services\Interfaces;

interface AntrianDokterServiceInterface
{
    public function getAll(array $fields, int $perPage = 10, array $filters = []);

    public function getById(int $id, array $fields = ['*']);

    public function create(array $data);

    public function update(int $id, array $data);

    public function delete(int $id);
}