<?php

namespace App\Repositories;

use App\Repositories\Interfaces\RepositoryInterface;
use Illuminate\Database\Eloquent\Model;

abstract class BaseRepository implements RepositoryInterface
{
    protected Model $model;

    public function __construct(Model $model)
    {
        $this->model = $model;
    }

    public function getModel(): Model
    {
        return $this->model;
    }

    public function getAll(array $fields = ['*'], int $perPage = 15)
    {
        return $this->model->select($fields)->latest()->orderBy('id')->paginate($perPage);
    }

    public function getById(int $id, array $fields = ['*'])
    {
        return $this->model->select($fields)->findOrFail($id);
    }

    public function create(array $data)
    {
        return $this->model->create($data);
    }

    public function update(int $id, array $data)
    {
        $record = $this->model->findOrFail($id);
        $record->update($data);

        return $record;
    }

    public function delete(int $id)
    {
        $record = $this->model->findOrFail($id);
        return $record->delete();
    }
}
