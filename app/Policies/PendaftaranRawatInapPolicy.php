<?php
namespace App\Policies;
use App\Models\PendaftaranRawatInap;
use App\Models\User;

class PendaftaranRawatInapPolicy
{
    public function viewAny(?User $user): bool
    {
        if (!$user) {
            return false;
        }

        return $user->hasAnyRole(['Admin', 'Dokter', 'Perawat', 'Administrasi', 'Resepsionis']);
    }
    public function view(User $user, PendaftaranRawatInap $pendaftaranRawatInap): bool
    {
        return $user->hasAnyRole(['Admin', 'Dokter', 'Perawat', 'Administrasi', 'Resepsionis']);
    }
    public function create(User $user): bool
    {
        return $user->hasAnyRole(['Admin', 'Administrasi', 'Resepsionis', 'Dokter']);
    }
    public function update(User $user, PendaftaranRawatInap $pendaftaranRawatInap): bool
    {
        return $user->hasAnyRole(['Admin', 'Administrasi', 'Resepsionis']);
    }
    public function delete(User $user, PendaftaranRawatInap $pendaftaranRawatInap): bool
    {
        return $user->isAdmin();
    }
    public function restore(User $user, PendaftaranRawatInap $pendaftaranRawatInap): bool
    {
        return $user->isAdmin();
    }
    public function forceDelete(User $user, PendaftaranRawatInap $pendaftaranRawatInap): bool
    {
        return $user->isAdmin();
    }
}
