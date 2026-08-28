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
        Schema::create('pasien_tindakan', function (Blueprint $table) {
            $table->id();
            $table->foreignId('antrian_dokter_id')->constrained('antrian_dokter')->cascadeOnDelete();
            $table->foreignId('ruang_tindakan_id')->constrained('ruang_tindakan')->cascadeOnDelete();
            $table->foreignId('dokter_id')->constrained('dokter')->cascadeOnDelete();
            $table->text('catatan_tindakan');
            $table->dateTime('waktu_tindakan');
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('pasien_tindakan');
    }
};
