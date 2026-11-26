<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Model;

class AntrianApotek extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'antrian_apotek';
    protected $fillable = [
        'no_antrian_apotek',
        'resep_id',
        'pasien_id',
        'pegawai_id',
        'status',
        'waktu_mulai',
        'waktu_selesai',
    ];

    protected $casts = [
        'waktu_mulai' => 'datetime',
        'waktu_selesai' => 'datetime',
    ];

    public function resepObat()
    {
        return $this->belongsTo(ResepObat::class, 'resep_id');
    }

    public function pasien()
    {
        return $this->belongsTo(Pasien::class);
    }

    public function pegawai()
    {
        return $this->belongsTo(Pegawai::class);
    }
}
