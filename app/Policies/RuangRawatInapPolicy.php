<?php
namespace App\Policies;
use App\Models\RuangRawatInap;
use App\Models\User;

class RuangRawatInapPolicy
{
    public function viewAny(?User $user): bool
    {
        if (!$user) {
            return false;
        }

        return $user->hasAnyRole(['Admin', 'Dokter', 'Perawat', 'Administrasi', 'Apoteker', 'Resepsionis']);
    }
    public function view(User $user, RuangRawatInap $ruangRawatInap): bool
    {
        return $user->hasAnyRole(['Admin', 'Dokter', 'Perawat', 'Administrasi', 'Apoteker', 'Resepsionis']);
    }
    public function create(User $user): bool
    {
        return $user->hasAnyRole(['Admin', 'Administrasi', 'Resepsionis']);
    }
    public function update(User $user, RuangRawatInap $ruangRawatInap): bool
    {
        return $user->hasAnyRole(['Admin', 'Administrasi', 'Resepsionis']);
    }
    public function delete(User $user, RuangRawatInap $ruangRawatInap): bool
    {
        return $user->isAdmin();
    }
    public function restore(User $user, RuangRawatInap $ruangRawatInap): bool
    {
        return $user->isAdmin();
    }
    public function forceDelete(User $user, RuangRawatInap $ruangRawatInap): bool
    {
        return $user->isAdmin();
    }
}
