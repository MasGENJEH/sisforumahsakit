<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Model;

class Obat extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'obat';

    protected $fillable = [
        'kode_obat',
        'nama_obat',
        'kategori',
        'stok',
        'harga',
    ];

    protected $casts = [
        'stok' => 'integer',
        'harga' => 'decimal:2',
    ];

    public function resepDetail()
    {
        return $this->hasMany(ResepDetail::class);
    }
}
