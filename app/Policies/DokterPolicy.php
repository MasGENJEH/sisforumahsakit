<?php

namespace App\Policies;

use App\Models\Dokter;
use App\Models\Pegawai;

class DokterPolicy
{
    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(Pegawai $pegawai): bool
    {
        return $pegawai->hasAnyRole(['Admin', 'Dokter', 'Perawat', 'Apoteker', 'Administrasi']);
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(Pegawai $pegawai, Dokter $dokter): bool
    {
        return $pegawai->hasAnyRole(['Admin', 'Dokter', 'Perawat', 'Apoteker', 'Administrasi']);
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(Pegawai $pegawai): bool
    {
        return $pegawai->hasAnyRole(['Admin', 'Administrasi']);
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(Pegawai $pegawai, Dokter $dokter): bool
    {
        return $pegawai->hasAnyRole(['Admin', 'Administrasi']);
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(Pegawai $pegawai, Dokter $dokter): bool
    {
        return $pegawai->isAdmin();
    }

    /**
     * Determine whether the user can restore the model.
     */
    public function restore(Pegawai $pegawai, Dokter $dokter): bool
    {
        return $pegawai->isAdmin();
    }

    /**
     * Determine whether the user can permanently delete the model.
     */
    public function forceDelete(Pegawai $pegawai, Dokter $dokter): bool
    {
        return $pegawai->isAdmin();
    }
}