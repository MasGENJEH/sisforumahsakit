<?php

namespace App\Policies;

use App\Models\AntrianDokter;
use App\Models\User;

class AntrianDokterPolicy
{
    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(?User $user): bool
    {
        if (!$user) {
            return false;
        }

        return $user->hasAnyRole(['Admin', 'Dokter', 'Perawat', 'Apoteker', 'Administrasi', 'Resepsionis']);
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, AntrianDokter $antrianDokter): bool
    {
        return $user->hasAnyRole(['Admin', 'Dokter', 'Perawat', 'Apoteker', 'Administrasi', 'Resepsionis']);
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(User $user): bool
    {
        return $user->hasAnyRole(['Admin', 'Administrasi', 'Resepsionis', 'Dokter']);
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, AntrianDokter $antrianDokter): bool
    {
        return $user->hasAnyRole(['Admin', 'Administrasi', 'Resepsionis', 'Dokter']);
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, AntrianDokter $antrianDokter): bool
    {
        return $user->hasAnyRole(['Admin', 'Dokter']);
    }

    /**
     * Determine whether the user can restore the model.
     */
    public function restore(User $user, AntrianDokter $antrianDokter): bool
    {
        return $user->isAdmin();
    }

    /**
     * Determine whether the user can permanently delete the model.
     */
    public function forceDelete(User $user, AntrianDokter $antrianDokter): bool
    {
        return $user->isAdmin();
    }
}
