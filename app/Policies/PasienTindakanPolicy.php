<?php

namespace App\Policies;

use App\Models\PasienTindakan;
use App\Models\User;

class PasienTindakanPolicy
{
    public function viewAny(?User $user): bool
    {
        if (!$user) {
            return false;
        }

        return $user->hasAnyRole(['Admin', 'Dokter', 'Perawat', 'Administrasi', 'Resepsionis']);
    }

    public function view(User $user, PasienTindakan $pasienTindakan): bool
    {
        return $user->hasAnyRole(['Admin', 'Dokter', 'Perawat', 'Administrasi', 'Resepsionis']);
    }

    public function create(User $user): bool
    {
        return $user->hasAnyRole(['Admin', 'Dokter', 'Perawat']);
    }

    public function update(User $user, PasienTindakan $pasienTindakan): bool
    {
        return $user->hasAnyRole(['Admin', 'Dokter', 'Perawat']);
    }

    public function delete(User $user, PasienTindakan $pasienTindakan): bool
    {
        return $user->isAdmin();
    }

    public function restore(User $user, PasienTindakan $pasienTindakan): bool
    {
        return $user->isAdmin();
    }

    public function forceDelete(User $user, PasienTindakan $pasienTindakan): bool
    {
        return $user->isAdmin();
    }
}
