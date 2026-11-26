<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Notifications\Notifiable;

class Pegawai extends Model
{
    use HasFactory, Notifiable, SoftDeletes;

    protected $table = 'pegawai';

    protected $fillable = [
        'user_id',
        'nip',
        'nama',
        'jabatan',
        'no_hp',
    ];

    protected $hidden = [];

    protected $appends = [
        'role',
        'name',
    ];

    /**
     * Get the name attribute (alias for nama).
     */
    public function getNameAttribute(): string
    {
        return $this->attributes['nama'] ?? '';
    }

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
        return [];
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

    /**
     * Get the user associated with the pegawai.
     */
    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function antrianApotek()
    {
        return $this->hasMany(AntrianApotek::class);
    }

    public function dokter()
    {
        return $this->hasOne(Dokter::class, 'user_id', 'user_id');
    }

    public function pegawaiRuangan()
    {
        return $this->hasMany(PegawaiRuangan::class);
    }
}
