<?php
namespace App\Policies;
use App\Models\Pegawai;
use App\Models\ResepDetail;

class ResepDetailPolicy
{
    public function viewAny(Pegawai $pegawai): bool
    {
        return $pegawai->hasAnyRole(['Admin', 'Dokter', 'Apoteker', 'Administrasi']);
    }
    public function view(Pegawai $pegawai, ResepDetail $resepDetail): bool
    {
        return $pegawai->hasAnyRole(['Admin', 'Dokter', 'Apoteker', 'Administrasi']);
    }
    public function create(Pegawai $pegawai): bool
    {
        return $pegawai->hasAnyRole(['Admin', 'Dokter']);
    }
    public function update(Pegawai $pegawai, ResepDetail $resepDetail): bool
    {
        return $pegawai->hasAnyRole(['Admin', 'Dokter']);
    }
    public function delete(Pegawai $pegawai, ResepDetail $resepDetail): bool
    {
        return $pegawai->isAdmin();
    }
    public function restore(Pegawai $pegawai, ResepDetail $resepDetail): bool
    {
        return $pegawai->isAdmin();
    }
    public function forceDelete(Pegawai $pegawai, ResepDetail $resepDetail): bool
    {
        return $pegawai->isAdmin();
    }
}
