<?php

namespace App\Policies;

use App\Models\ResepDetail;
use App\Models\User;

class ResepDetailPolicy
{
    public function viewAny(?User $user): bool
    {
        if (!$user) {
            return false;
        }

        return $user->hasAnyRole(['Admin', 'Dokter', 'Apoteker', 'Administrasi', 'Resepsionis']);
    }

    public function view(User $user, ResepDetail $resepDetail): bool
    {
        return $user->hasAnyRole(['Admin', 'Dokter', 'Apoteker', 'Administrasi', 'Resepsionis']);
    }

    public function create(User $user): bool
    {
        return $user->hasAnyRole(['Admin', 'Dokter']);
    }

    public function update(User $user, ResepDetail $resepDetail): bool
    {
        return $user->hasAnyRole(['Admin', 'Dokter'])
            && ($user->isAdmin() || optional(optional($resepDetail->resepObat)->antrianDokter)->dokter_id === $user->dokter?->id);
    }

    public function delete(User $user, ResepDetail $resepDetail): bool
    {
        return $user->hasAnyRole(['Admin', 'Dokter']);
    }

    public function restore(User $user, ResepDetail $resepDetail): bool
    {
        return $user->isAdmin();
    }

    public function forceDelete(User $user, ResepDetail $resepDetail): bool
    {
        return $user->isAdmin();
    }
}
