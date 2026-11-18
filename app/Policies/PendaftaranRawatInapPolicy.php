<?php
namespace App\Policies;
use App\Models\Pegawai;
use App\Models\PendaftaranRawatInap;

class PendaftaranRawatInapPolicy
{
    public function viewAny(Pegawai $pegawai): bool
    {
        return $pegawai->hasAnyRole(['Admin', 'Dokter', 'Perawat', 'Administrasi']);
    }
    public function view(Pegawai $pegawai, PendaftaranRawatInap $pendaftaranRawatInap): bool
    {
        return $pegawai->hasAnyRole(['Admin', 'Dokter', 'Perawat', 'Administrasi']);
    }
    public function create(Pegawai $pegawai): bool
    {
        return $pegawai->hasAnyRole(['Admin', 'Administrasi', 'Dokter']);
    }
    public function update(Pegawai $pegawai, PendaftaranRawatInap $pendaftaranRawatInap): bool
    {
        return $pegawai->hasAnyRole(['Admin', 'Administrasi']);
    }
    public function delete(Pegawai $pegawai, PendaftaranRawatInap $pendaftaranRawatInap): bool
    {
        return $pegawai->isAdmin();
    }
    public function restore(Pegawai $pegawai, PendaftaranRawatInap $pendaftaranRawatInap): bool
    {
        return $pegawai->isAdmin();
    }
    public function forceDelete(Pegawai $pegawai, PendaftaranRawatInap $pendaftaranRawatInap): bool
    {
        return $pegawai->isAdmin();
    }
}
