<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Model;

class ResepDetail extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'resep_detail';
    protected $fillable = [
        'resep_id',
        'obat_id',
        'jumlah',
        'aturan_pakai',
    ];

    protected $casts = [
        'jumlah' => 'integer',
    ];

    public function resepObat()
    {
        return $this->belongsTo(ResepObat::class, 'resep_id');
    }

    public function obat()
    {
        return $this->belongsTo(Obat::class);
    }
}
