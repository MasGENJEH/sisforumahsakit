<?php

namespace App\Models;

use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Model;

class AntrianDokter extends Model
{
    use SoftDeletes;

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

    public function pasien()
    {
        return $this->belongsTo(Pasien::class);
    }

    public function dokter()
    {
        return $this->belongsTo(Dokter::class);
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
