<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class AntrianDokter extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'antrian_dokter';
    protected $fillable = [
        'no_antrian',
        'pasien_id',
        'dokter_id',
        'tanggal_kunjungan',
        'keluhan',
        'diagnosa',
        'status',
    ];

    protected $casts = [
        'tanggal_kunjungan' => 'date',
    ];

    public function pasien()
    {
        return $this->belongsTo(Pasien::class);
    }

    public function dokter()
    {
        return $this->belongsTo(Dokter::class, 'dokter_id');
    }

    public function pasienTindakan()
    {
        return $this->hasOne(PasienTindakan::class);
    }

    public function resepObat()
    {
        return $this->hasOne(ResepObat::class);
    }
}
