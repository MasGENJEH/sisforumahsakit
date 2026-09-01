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
        Schema::create('spesialisasi', function (Blueprint $table) {
            $table->id();
            $table->string('kode_spesialisasi', 20)->unique();
            $table->string('nama_spesialisasi'); // misal: 'Penyakit Dalam', 'Anak', 'Gigi'
            $table->string('gelar')->nullable(); // misal: 'Sp.PD', 'Sp.A', 'Sp.KG'
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('spesialisasi');
    }
};
