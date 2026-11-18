<?php
namespace App\Policies;
use App\Models\Pegawai;
use App\Models\RuangRawatInap;

class RuangRawatInapPolicy
{
    public function viewAny(Pegawai $pegawai): bool
    {
        return $pegawai->hasAnyRole(['Admin', 'Dokter', 'Perawat', 'Administrasi', 'Apoteker']);
    }
    public function view(Pegawai $pegawai, RuangRawatInap $ruangRawatInap): bool
    {
        return $pegawai->hasAnyRole(['Admin', 'Dokter', 'Perawat', 'Administrasi', 'Apoteker']);
    }
    public function create(Pegawai $pegawai): bool
    {
        return $pegawai->hasAnyRole(['Admin', 'Administrasi']);
    }
    public function update(Pegawai $pegawai, RuangRawatInap $ruangRawatInap): bool
    {
        return $pegawai->hasAnyRole(['Admin', 'Administrasi']);
    }
    public function delete(Pegawai $pegawai, RuangRawatInap $ruangRawatInap): bool
    {
        return $pegawai->isAdmin();
    }
    public function restore(Pegawai $pegawai, RuangRawatInap $ruangRawatInap): bool
    {
        return $pegawai->isAdmin();
    }
    public function forceDelete(Pegawai $pegawai, RuangRawatInap $ruangRawatInap): bool
    {
        return $pegawai->isAdmin();
    }
}
