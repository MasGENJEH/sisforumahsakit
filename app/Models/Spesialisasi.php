<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Spesialisasi extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'spesialisasi';

    protected $fillable = [
        'kode_spesialisasi',
        'nama_spesialisasi',
        'gelar',
        'deskripsi',
    ];

    public function dokters(): HasMany
    {
        return $this->hasMany(Dokter::class);
    }
}
