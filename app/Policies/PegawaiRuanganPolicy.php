<?php
namespace App\Policies;
use App\Models\PegawaiRuangan;
use App\Models\User;

class PegawaiRuanganPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasAnyRole(['Admin', 'Perawat', 'Administrasi']);
    }
    public function view(User $user, PegawaiRuangan $pegawaiRuangan): bool
    {
        return $user->hasAnyRole(['Admin', 'Perawat', 'Administrasi']);
    }
    public function create(User $user): bool
    {
        return $user->hasAnyRole(['Admin', 'Administrasi']);
    }
    public function update(User $user, PegawaiRuangan $pegawaiRuangan): bool
    {
        return $user->hasAnyRole(['Admin', 'Administrasi']);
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
