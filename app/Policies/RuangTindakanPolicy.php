<?php
namespace App\Policies;
use App\Models\RuangTindakan;
use App\Models\User;

class RuangTindakanPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasAnyRole(['Admin', 'Dokter', 'Perawat', 'Administrasi']);
    }
    public function view(User $user, RuangTindakan $ruangTindakan): bool
    {
        return $user->hasAnyRole(['Admin', 'Dokter', 'Perawat', 'Administrasi']);
    }
    public function create(User $user): bool
    {
        return $user->hasAnyRole(['Admin', 'Administrasi']);
    }
    public function update(User $user, RuangTindakan $ruangTindakan): bool
    {
        return $user->hasAnyRole(['Admin', 'Administrasi']);
    }
    public function delete(User $user, RuangTindakan $ruangTindakan): bool
    {
        return $user->isAdmin();
    }
    public function restore(User $user, RuangTindakan $ruangTindakan): bool
    {
        return $user->isAdmin();
    }
    public function forceDelete(User $user, RuangTindakan $ruangTindakan): bool
    {
        return $user->isAdmin();
    }
}
