<?php

namespace App\Models;

use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Model;

class PasienTindakan extends Model
{
    use SoftDeletes;

    protected $table = 'pasien_tindakan';
    protected $fillable = [
        'antrian_dokter_id',
        'ruang_tindakan_id',
        'dokter_id',
        'catatan_tindakan',
        'waktu_tindakan',
    ];

    public function antrianDokter()
    {
        return $this->belongsTo(AntrianDokter::class);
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
