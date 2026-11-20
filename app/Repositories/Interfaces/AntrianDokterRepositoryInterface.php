<?php

namespace App\Repositories\Interfaces;

interface AntrianDokterRepositoryInterface extends RepositoryInterface
{
    public function getAll(array $fields = ['*'], int $perPage = 15, array $filters = []);
    public function getTodayQueueByDokter(int $dokterId, ?string $date = null): array;
    public function getDisplayPoli(int $dokterId, ?string $date = null): array;
    public function getAllDisplayPoli(?string $date = null): array;
    public function callPatient(int $id);
    public function updateStatus(int $id, string $status);
}
