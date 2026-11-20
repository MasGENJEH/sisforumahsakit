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
        Schema::table('pegawai', function (Blueprint $table) {
            $table->string('jabatan', 50)->change();
        });

        Schema::table('dokter', function (Blueprint $table) {
            $table->foreignId('pegawai_id')->nullable()->after('id')->constrained('pegawai')->nullOnDelete();
        });

        Schema::table('antrian_dokter', function (Blueprint $table) {
            $table->string('status', 30)->default('Menunggu')->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('antrian_dokter', function (Blueprint $table) {
            $table->enum('status', ['Menunggu', 'Dipanggil', 'Selesai', 'Batal'])->default('Menunggu')->change();
        });

        Schema::table('dokter', function (Blueprint $table) {
            $table->dropForeign(['pegawai_id']);
            $table->dropColumn('pegawai_id');
        });

        Schema::table('pegawai', function (Blueprint $table) {
            $table->enum('jabatan', ['Admin', 'Resepsionis', 'Apoteker', 'Perawat'])->change();
        });
    }
};
