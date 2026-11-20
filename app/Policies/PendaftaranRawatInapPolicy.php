<?php
namespace App\Policies;
use App\Models\PendaftaranRawatInap;
use App\Models\User;

class PendaftaranRawatInapPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasAnyRole(['Admin', 'Dokter', 'Perawat', 'Administrasi']);
    }
    public function view(User $user, PendaftaranRawatInap $pendaftaranRawatInap): bool
    {
        return $user->hasAnyRole(['Admin', 'Dokter', 'Perawat', 'Administrasi']);
    }
    public function create(User $user): bool
    {
        return $user->hasAnyRole(['Admin', 'Administrasi', 'Dokter']);
    }
    public function update(User $user, PendaftaranRawatInap $pendaftaranRawatInap): bool
    {
        return $user->hasAnyRole(['Admin', 'Administrasi']);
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
