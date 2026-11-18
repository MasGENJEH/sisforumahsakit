<?php

namespace App\Policies;

use App\Models\PasienTindakan;
use App\Models\Pegawai;

class PasienTindakanPolicy
{
    public function viewAny(Pegawai $pegawai): bool
    {
        return $pegawai->hasAnyRole(['Admin', 'Dokter', 'Perawat', 'Administrasi']);
    }

    public function view(Pegawai $pegawai, PasienTindakan $pasienTindakan): bool
    {
        return $pegawai->hasAnyRole(['Admin', 'Dokter', 'Perawat', 'Administrasi']);
    }

    public function create(Pegawai $pegawai): bool
    {
        return $pegawai->hasAnyRole(['Admin', 'Dokter', 'Perawat']);
    }

    public function update(Pegawai $pegawai, PasienTindakan $pasienTindakan): bool
    {
        return $pegawai->hasAnyRole(['Admin', 'Dokter', 'Perawat']);
    }

    public function delete(Pegawai $pegawai, PasienTindakan $pasienTindakan): bool
    {
        return $pegawai->isAdmin();
    }

    public function restore(Pegawai $pegawai, PasienTindakan $pasienTindakan): bool
    {
        return $pegawai->isAdmin();
    }

    public function forceDelete(Pegawai $pegawai, PasienTindakan $pasienTindakan): bool
    {
        return $pegawai->isAdmin();
    }
}
