<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Model;

class ResepObat extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'resep_obat';
    protected $fillable = [
        'antrian_dokter_id',
        'catatan_dokter',
    ];

    public function antrianDokter()
    {
        return $this->belongsTo(AntrianDokter::class);
    }

    public function antrianApotek()
    {
        return $this->hasOne(AntrianApotek::class, 'resep_id');
    }

    public function resepDetails()
    {
        return $this->hasMany(ResepDetail::class, 'resep_id');
    }
}
