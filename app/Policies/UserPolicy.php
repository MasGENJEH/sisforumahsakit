<?php

namespace App\Policies;

use App\Models\Pegawai;

class UserPolicy
{
    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(Pegawai $pegawai): bool
    {
        return $pegawai->isAdmin();
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(Pegawai $pegawai, Pegawai $model): bool
    {
        return $pegawai->isAdmin() || $pegawai->id === $model->id;
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(Pegawai $pegawai): bool
    {
        return $pegawai->isAdmin();
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(Pegawai $pegawai, Pegawai $model): bool
    {
        return $pegawai->isAdmin() || $pegawai->id === $model->id;
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(Pegawai $pegawai, Pegawai $model): bool
    {
        return $pegawai->isAdmin();
    }

    /**
     * Determine whether the user can restore the model.
     */
    public function restore(Pegawai $pegawai, Pegawai $model): bool
    {
        return $pegawai->isAdmin();
    }

    /**
     * Determine whether the user can permanently delete the model.
     */
    public function forceDelete(Pegawai $pegawai, Pegawai $model): bool
    {
        return $pegawai->isAdmin();
    }
}