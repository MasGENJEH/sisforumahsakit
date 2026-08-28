<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('obat', function (Blueprint $table) {
            $table->id();
            $table->string('kode_obat', 15)->unique();
            $table->string('nama_obat', 100);
            $table->enum('kategori', ['tablet', 'sirup', 'puyer', 'kapsul', 'kaplet', 'salep', 'injeksi', 'tetes', 'inhaler', 'supositoria', 'lainnya'])->default('lainnya');
            $table->integer('stok')->default(0);
            $table->decimal('harga', 10, 2)->default(0.00);
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('obat');
    }
};
