<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Model;

class PendaftaranRawatInap extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'pendaftaran_rawat_inap';
    protected $fillable = [
        'pasien_id',
        'ruang_rawat_inap_id',
        'dokter_pj_id',
        'tgl_masuk',
        'tgl_keluar',
        'status',
    ];

    protected $casts = [
        'tgl_masuk' => 'date',
        'tgl_keluar' => 'date',
    ];

    public function pasien()
    {
        return $this->belongsTo(Pasien::class);
    }

    public function ruangRawatInap()
    {
        return $this->belongsTo(RuangRawatInap::class);
    }

    public function dokterPj()
    {
        return $this->belongsTo(Dokter::class, 'dokter_pj_id');
    }
}
