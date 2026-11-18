<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Model;

class Pasien extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'pasien';

    protected $fillable = [
        'no_rm',
        'nik',
        'nama',
        'tanggal_lahir',
        'jenis_kelamin',
        'alamat',
        'no_hp',
    ];

    public function antrianDokter()
    {
        return $this->hasMany(AntrianDokter::class);
    }

    public function pendaftaranRawatInap()
    {
        return $this->hasMany(PendaftaranRawatInap::class);
    }

    public function pasienTindakan()
    {
        return $this->hasMany(PasienTindakan::class);
    }

    public function resepObat()
    {
        return $this->hasMany(ResepObat::class);
    }
}
