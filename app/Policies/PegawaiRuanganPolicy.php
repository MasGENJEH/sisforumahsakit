<?php
namespace App\Policies;
use App\Models\PegawaiRuangan;
use App\Models\User;

class PegawaiRuanganPolicy
{
    public function viewAny(?User $user): bool
    {
        if (!$user) {
            return false;
        }

        return $user->hasAnyRole(['Admin', 'Perawat', 'Administrasi', 'Resepsionis']);
    }
    public function view(User $user, PegawaiRuangan $pegawaiRuangan): bool
    {
        return $user->hasAnyRole(['Admin', 'Perawat', 'Administrasi', 'Resepsionis']);
    }
    public function create(User $user): bool
    {
        return $user->hasAnyRole(['Admin', 'Administrasi', 'Resepsionis']);
    }
    public function update(User $user, PegawaiRuangan $pegawaiRuangan): bool
    {
        return $user->hasAnyRole(['Admin', 'Administrasi', 'Resepsionis']);
    }
    public function delete(User $user, PegawaiRuangan $pegawaiRuangan): bool
    {
        return $user->isAdmin();
    }
    public function restore(User $user, PegawaiRuangan $pegawaiRuangan): bool
    {
        return $user->isAdmin();
    }
    public function forceDelete(User $user, PegawaiRuangan $pegawaiRuangan): bool
    {
        return $user->isAdmin();
    }
}
