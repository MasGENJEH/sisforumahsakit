<?php

namespace App\Policies;

use App\Models\Pegawai;
use App\Models\ResepObat;

class ResepObatPolicy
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
    public function view(Pegawai $pegawai, ResepObat $resepObat): bool
    {
        return $pegawai->hasAnyRole(['Admin', 'Dokter', 'Perawat', 'Apoteker', 'Administrasi']);
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(Pegawai $pegawai): bool
    {
        return $pegawai->hasAnyRole(['Admin', 'Dokter']);
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(Pegawai $pegawai, ResepObat $resepObat): bool
    {
        return $pegawai->hasAnyRole(['Admin', 'Dokter']);
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(Pegawai $pegawai, ResepObat $resepObat): bool
    {
        return $pegawai->isAdmin();
    }

    /**
     * Determine whether the user can restore the model.
     */
    public function restore(Pegawai $pegawai, ResepObat $resepObat): bool
    {
        return $pegawai->isAdmin();
    }

    /**
     * Determine whether the user can permanently delete the model.
     */
    public function forceDelete(Pegawai $pegawai, ResepObat $resepObat): bool
    {
        return $pegawai->isAdmin();
    }
}