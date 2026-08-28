<?php

namespace App\Models;

use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Model;

class RuangTindakan extends Model
{
    use SoftDeletes;

    protected $table = 'ruang_tindakan';

    protected $fillable = [
        'kode_ruang',
        'nama_ruangan',
        'jenis_tindakan',
        'status',
    ];

    public function pasienTindakan()
    {
        return $this->hasMany(PasienTindakan::class);
    }
}
