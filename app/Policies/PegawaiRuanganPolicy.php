<?php
namespace App\Policies;
use App\Models\Pegawai;
use App\Models\PegawaiRuangan;

class PegawaiRuanganPolicy
{
    public function viewAny(Pegawai $pegawai): bool
    {
        return $pegawai->hasAnyRole(['Admin', 'Perawat', 'Administrasi']);
    }
    public function view(Pegawai $pegawai, PegawaiRuangan $pegawaiRuangan): bool
    {
        return $pegawai->hasAnyRole(['Admin', 'Perawat', 'Administrasi']);
    }
    public function create(Pegawai $pegawai): bool
    {
        return $pegawai->hasAnyRole(['Admin', 'Administrasi']);
    }
    public function update(Pegawai $pegawai, PegawaiRuangan $pegawaiRuangan): bool
    {
        return $pegawai->hasAnyRole(['Admin', 'Administrasi']);
    }
    public function delete(Pegawai $pegawai, PegawaiRuangan $pegawaiRuangan): bool
    {
        return $pegawai->isAdmin();
    }
    public function restore(Pegawai $pegawai, PegawaiRuangan $pegawaiRuangan): bool
    {
        return $pegawai->isAdmin();
    }
    public function forceDelete(Pegawai $pegawai, PegawaiRuangan $pegawaiRuangan): bool
    {
        return $pegawai->isAdmin();
    }
}
