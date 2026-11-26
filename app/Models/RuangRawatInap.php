<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Model;

class RuangRawatInap extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'ruang_rawat_inap';

    protected $fillable = [
        'kode_ruang',
        'nama_ruangan',
        'kelas',
        'kapasitas',
        'terisi',
        'tarif_per_hari',
    ];

    protected $casts = [
        'kapasitas' => 'integer',
        'terisi' => 'integer',
        'tarif_per_hari' => 'decimal:2',
    ];

    public function pendaftaranRawatInap()
    {
        return $this->hasMany(PendaftaranRawatInap::class);
    }

    public function pegawaiRuangan()
    {
        return $this->hasMany(PegawaiRuangan::class);
    }
}
