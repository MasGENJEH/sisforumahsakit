<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class PasienTindakan extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'pasien_tindakan';
    protected $fillable = [
        'antrian_dokter_id',
        'ruang_tindakan_id',
        'dokter_id',
        'catatan_tindakan',
        'waktu_tindakan',
    ];

    protected $casts = [
        'waktu_tindakan' => 'datetime',
    ];

    public function antrianDokter()
    {
        return $this->belongsTo(AntrianDokter::class, 'antrian_dokter_id');
    }

    public function ruangTindakan()
    {
        return $this->belongsTo(RuangTindakan::class);
    }

    public function dokter()
    {
        return $this->belongsTo(Dokter::class);
    }
}
