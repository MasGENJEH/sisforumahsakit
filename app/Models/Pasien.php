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

    protected $casts = [
        'tanggal_lahir' => 'date',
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
        return $this->hasManyThrough(
            ResepObat::class,
            AntrianDokter::class,
            'pasien_id',
            'antrian_dokter_id'
        );
    }

    public function antrianApotek()
    {
        return $this->hasMany(AntrianApotek::class);
    }
}
