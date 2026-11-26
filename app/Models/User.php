<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    use HasFactory, Notifiable, SoftDeletes;

    protected $table = 'users';

    protected $fillable = [
        'name',
        'email',
        'password',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $appends = [
        'role',
        'nama',
    ];

    /**
     * Get the nama attribute from the related dokter/pegawai record.
     * Falls back to users.name only when no real name is available.
     */
    public function getNamaAttribute(): string
    {
        $nama = trim((string) ($this->dokter?->nama ?: $this->pegawai?->nama));

        if ($nama !== '') {
            return $nama;
        }

        return (string) ($this->attributes['name'] ?? '');
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    /**
     * Get the role attribute based on related pegawai jabatan or dokter.
     */
    public function getRoleAttribute(): ?string
    {
        if ($this->dokter) {
            return 'Dokter';
        }

        if ($this->pegawai) {
            return $this->pegawai->jabatan;
        }

        return null;
    }

    /**
     * Check if the user has a specific role.
     */
    public function hasRole(string $role): bool
    {
        return strtolower((string) $this->role) === strtolower($role);
    }

    /**
     * Check if the user has any of the given roles.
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
     * Check if the user is an admin.
     */
    public function isAdmin(): bool
    {
        return $this->hasRole('Admin');
    }

    /**
     * Get the pegawai associated with the user.
     */
    public function pegawai()
    {
        return $this->hasOne(Pegawai::class, 'user_id');
    }

    /**
     * Get the dokter associated with the user.
     */
    public function dokter()
    {
        return $this->hasOne(Dokter::class, 'user_id');
    }
}
