<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Dokter extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'dokter';

    protected $fillable = [
        'user_id',
        'pegawai_id',
        'spesialisasi_id',
        'sip',
        'nama',
        'no_hp',
        'jadwal_praktik',
    ];

    protected $casts = [
        'jadwal_praktik' => 'array',
    ];

    /**
     * Get the user associated with the dokter.
     */
    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function pegawai()
    {
        return $this->belongsTo(Pegawai::class);
    }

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
