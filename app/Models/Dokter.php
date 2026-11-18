<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Model;

class Dokter extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'dokter';

    protected $fillable = [
        'spesialisasi_id',
        'sip',
        'nama',
        'no_hp',
        'jadwal_praktik',
    ];

    protected $casts = [
        'jadwal_praktik' => 'array',
    ];

    public function antrianDokter()
    {
        return $this->hasMany(AntrianDokter::class);
    }

    public function spesialisasi()
    {
        return $this->belongsTo(Spesialisasi::class);
    }

    public function pendaftaranRawatInap()
    {
        return $this->hasMany(PendaftaranRawatInap::class, 'dokter_pj_id');
    }

    public function pasienTindakan()
    {
        return $this->hasMany(PasienTindakan::class, 'dokter_id');
    }
}
