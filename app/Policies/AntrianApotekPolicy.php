<?php

namespace App\Policies;

use App\Models\AntrianApotek;
use App\Models\User;

class AntrianApotekPolicy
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
    public function view(User $user, AntrianApotek $antrianApotek): bool
    {
        return $user->hasAnyRole(['Admin', 'Dokter', 'Perawat', 'Apoteker', 'Administrasi', 'Resepsionis']);
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(User $user): bool
    {
        return $user->hasAnyRole(['Admin', 'Dokter', 'Apoteker']);
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, AntrianApotek $antrianApotek): bool
    {
        return $user->hasAnyRole(['Admin', 'Apoteker']);
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, AntrianApotek $antrianApotek): bool
    {
        return $user->isAdmin();
    }

    /**
     * Determine whether the user can restore the model.
     */
    public function restore(User $user, AntrianApotek $antrianApotek): bool
    {
        return $user->isAdmin();
    }

    /**
     * Determine whether the user can permanently delete the model.
     */
    public function forceDelete(User $user, AntrianApotek $antrianApotek): bool
    {
        return $user->isAdmin();
    }
}