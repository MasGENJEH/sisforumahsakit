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
        Schema::create('antrian_apotek', function (Blueprint $table) {
            $table->id();
            $table->string('no_antrian_apotek', 10);
            $table->foreignId('resep_id')->unique()->constrained('resep_obat')->cascadeOnDelete();
            $table->foreignId('pasien_id')->constrained('pasien')->cascadeOnDelete();
            $table->foreignId('pegawai_id')->nullable()->constrained('pegawai')->nullOnDelete();
            $table->enum('status', ['Menunggu Racik', 'Diproses', 'Siap Diambil', 'Selesai'])->default('Menunggu Racik');
            $table->timestamp('waktu_mulai')->nullable();
            $table->timestamp('waktu_selesai')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('antrian_apotek');
    }
};
