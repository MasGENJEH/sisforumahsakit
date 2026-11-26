<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Model;

class PegawaiRuangan extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'pegawai_ruangan';
    protected $fillable = [
        'pegawai_id',
        'ruang_rawat_inap_id',
        'shift',
        'tanggal_tugas',
    ];

    protected $casts = [
        'tanggal_tugas' => 'date',
    ];

    public function pegawai()
    {
        return $this->belongsTo(Pegawai::class);
    }

    public function ruangRawatInap()
    {
        return $this->belongsTo(RuangRawatInap::class);
    }
}
