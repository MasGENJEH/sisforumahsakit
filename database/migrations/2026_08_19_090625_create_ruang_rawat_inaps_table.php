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
        Schema::create('ruang_rawat_inap', function (Blueprint $table) {
            $table->id();
            $table->string('kode_ruang', 10)->unique();
            $table->string('nama_ruangan', 50);
            $table->enum('kelas', ['VVIP', 'VIP', 'Kelas 1', 'Kelas 2', 'Kelas 3']);
            $table->integer('kapasitas')->default(1);
            $table->integer('terisi')->default(0);
            $table->decimal('tarif_per_hari', 12, 2)->default(0.00);
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('ruang_rawat_inap');
    }
};
