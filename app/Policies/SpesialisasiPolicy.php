<?php
namespace App\Policies;
use App\Models\Pegawai;
use App\Models\Spesialisasi;

class SpesialisasiPolicy
{
    public function viewAny(Pegawai $pegawai): bool
    {
        return $pegawai->hasAnyRole(['Admin', 'Dokter', 'Administrasi', 'Perawat', 'Apoteker']);
    }
    public function view(Pegawai $pegawai, Spesialisasi $spesialisasi): bool
    {
        return $pegawai->hasAnyRole(['Admin', 'Dokter', 'Administrasi', 'Perawat', 'Apoteker']);
    }
    public function create(Pegawai $pegawai): bool
    {
        return $pegawai->hasAnyRole(['Admin', 'Administrasi']);
    }
    public function update(Pegawai $pegawai, Spesialisasi $spesialisasi): bool
    {
        return $pegawai->hasAnyRole(['Admin', 'Administrasi']);
    }
    public function delete(Pegawai $pegawai, Spesialisasi $spesialisasi): bool
    {
        return $pegawai->isAdmin();
    }
    public function restore(Pegawai $pegawai, Spesialisasi $spesialisasi): bool
    {
        return $pegawai->isAdmin();
    }
    public function forceDelete(Pegawai $pegawai, Spesialisasi $spesialisasi): bool
    {
        return $pegawai->isAdmin();
    }
}
