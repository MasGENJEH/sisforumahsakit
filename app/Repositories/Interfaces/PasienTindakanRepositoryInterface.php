<?php

namespace App\Repositories\Interfaces;

interface PasienTindakanRepositoryInterface
{
    public function getAll(array $fields, int $perPage);

    public function getById(int $id, array $fields = ['*']);

    public function create(array $data);

    public function update(int $id, array $data);

    public function delete(int $id);
}