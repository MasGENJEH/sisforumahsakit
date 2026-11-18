<?php
namespace App\Policies;
use App\Models\Pegawai;
use App\Models\RuangTindakan;

class RuangTindakanPolicy
{
    public function viewAny(Pegawai $pegawai): bool
    {
        return $pegawai->hasAnyRole(['Admin', 'Dokter', 'Perawat', 'Administrasi']);
    }
    public function view(Pegawai $pegawai, RuangTindakan $ruangTindakan): bool
    {
        return $pegawai->hasAnyRole(['Admin', 'Dokter', 'Perawat', 'Administrasi']);
    }
    public function create(Pegawai $pegawai): bool
    {
        return $pegawai->hasAnyRole(['Admin', 'Administrasi']);
    }
    public function update(Pegawai $pegawai, RuangTindakan $ruangTindakan): bool
    {
        return $pegawai->hasAnyRole(['Admin', 'Administrasi']);
    }
    public function delete(Pegawai $pegawai, RuangTindakan $ruangTindakan): bool
    {
        return $pegawai->isAdmin();
    }
    public function restore(Pegawai $pegawai, RuangTindakan $ruangTindakan): bool
    {
        return $pegawai->isAdmin();
    }
    public function forceDelete(Pegawai $pegawai, RuangTindakan $ruangTindakan): bool
    {
        return $pegawai->isAdmin();
    }
}
