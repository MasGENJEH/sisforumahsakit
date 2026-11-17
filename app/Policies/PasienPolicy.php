<?php

namespace App\Policies;

use App\Models\Pasien;
use App\Models\Pegawai;

class PasienPolicy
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
    public function view(Pegawai $pegawai, Pasien $pasien): bool
    {
        return $pegawai->hasAnyRole(['Admin', 'Dokter', 'Perawat', 'Apoteker', 'Administrasi']);
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(Pegawai $pegawai): bool
    {
        return $pegawai->hasAnyRole(['Admin', 'Administrasi', 'Dokter']);
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(Pegawai $pegawai, Pasien $pasien): bool
    {
        return $pegawai->hasAnyRole(['Admin', 'Administrasi']);
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(Pegawai $pegawai, Pasien $pasien): bool
    {
        return $pegawai->isAdmin();
    }

    /**
     * Determine whether the user can restore the model.
     */
    public function restore(Pegawai $pegawai, Pasien $pasien): bool
    {
        return $pegawai->isAdmin();
    }

    /**
     * Determine whether the user can permanently delete the model.
     */
    public function forceDelete(Pegawai $pegawai, Pasien $pasien): bool
    {
        return $pegawai->isAdmin();
    }
}