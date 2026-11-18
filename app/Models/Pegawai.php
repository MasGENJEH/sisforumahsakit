<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class Pegawai extends Authenticatable
{
    use HasFactory, Notifiable, SoftDeletes;

    protected $table = 'pegawai';

    protected $fillable = [
        'nip',
        'nama',
        'jabatan',
        'no_hp',
        'email',
        'password',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $appends = [
        'role',
    ];

    /**
     * Get the role attribute (alias for jabatan).
     */
    public function getRoleAttribute(): ?string
    {
        return $this->jabatan;
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'password' => 'hashed',
        ];
    }

    /**
     * Check if the pegawai has a specific role (based on jabatan).
     */
    public function hasRole(string $role): bool
    {
        return strtolower($this->jabatan) === strtolower($role);
    }

    /**
     * Check if the pegawai has any of the given roles.
     */
    public function hasAnyRole(array $roles): bool
    {
        foreach ($roles as $role) {
            if ($this->hasRole($role)) {
                return true;
            }
        }

        return false;
    }

    /**
     * Check if the pegawai is an admin.
     */
    public function isAdmin(): bool
    {
        return $this->hasRole('Admin');
    }

    public function antrianApotek()
    {
        return $this->hasMany(AntrianApotek::class);
    }

    public function pegawaiRuangan()
    {
        return $this->hasMany(PegawaiRuangan::class);
    }
}
