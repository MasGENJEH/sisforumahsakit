<?php

namespace App\Services\Interfaces;

interface AntrianDokterServiceInterface extends ServiceInterface
{
    public function getAll(array $fields = ['*'], int $perPage = 15, array $filters = []);
    public function getDashboardDokterData(int $dokterId, ?string $date = null): array;
    public function getDisplayPoliData(int $dokterId, ?string $date = null): array;
    public function getAllDisplayPoliData(?string $date = null): array;
    public function callPatient(int $id);
    public function updateStatus(int $id, string $status);
}
