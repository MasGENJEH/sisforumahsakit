<?php
namespace App\Policies;
use App\Models\Spesialisasi;
use App\Models\User;

class SpesialisasiPolicy
{
    public function viewAny(?User $user): bool
    {
        if (!$user) {
            return false;
        }

        return $user->hasAnyRole(['Admin', 'Dokter', 'Administrasi', 'Resepsionis', 'Perawat', 'Apoteker']);
    }
    public function view(User $user, Spesialisasi $spesialisasi): bool
    {
        return $user->hasAnyRole(['Admin', 'Dokter', 'Administrasi', 'Resepsionis', 'Perawat', 'Apoteker']);
    }
    public function create(User $user): bool
    {
        return $user->hasAnyRole(['Admin', 'Administrasi', 'Resepsionis']);
    }
    public function update(User $user, Spesialisasi $spesialisasi): bool
    {
        return $user->hasAnyRole(['Admin', 'Administrasi', 'Resepsionis']);
    }
    public function delete(User $user, Spesialisasi $spesialisasi): bool
    {
        return $user->isAdmin();
    }
    public function restore(User $user, Spesialisasi $spesialisasi): bool
    {
        return $user->isAdmin();
    }
    public function forceDelete(User $user, Spesialisasi $spesialisasi): bool
    {
        return $user->isAdmin();
    }
}
