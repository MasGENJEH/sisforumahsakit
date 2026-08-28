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
        Schema::create('pendaftaran_rawat_inap', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pasien_id')->constrained('pasien')->cascadeOnDelete();
            $table->foreignId('ruang_rawat_inap_id')->constrained('ruang_rawat_inap')->cascadeOnDelete();
            $table->foreignId('dokter_pj_id')->constrained('dokter')->cascadeOnDelete();
            $table->dateTime('tgl_masuk');
            $table->dateTime('tgl_keluar')->nullable();
            $table->enum('status', ['Dirawat', 'Selesai', 'Pulang', 'Rujuk'])->default('Dirawat');
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('pendaftaran_rawat_inap');
    }
};
