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
        // Tabel dokter: hapus pegawai_id
        Schema::table('dokter', function (Blueprint $table) {
            $table->dropForeign(['pegawai_id']);
            $table->dropColumn('pegawai_id');
        });

        // Tabel pegawai: hapus email dan password
        Schema::table('pegawai', function (Blueprint $table) {
            $table->dropColumn('email');
            $table->dropColumn('password');
        });

        // Buat user_id menjadi unique pada pegawai dan dokter (1:1)
        Schema::table('pegawai', function (Blueprint $table) {
            $table->unique('user_id');
        });

        Schema::table('dokter', function (Blueprint $table) {
            $table->unique('user_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('dokter', function (Blueprint $table) {
            $table->dropUnique(['user_id']);
        });

        Schema::table('pegawai', function (Blueprint $table) {
            $table->dropUnique(['user_id']);
            $table->string('email', 100)->unique()->after('no_hp');
            $table->string('password', 255)->after('email');
        });

        Schema::table('dokter', function (Blueprint $table) {
            $table->foreignId('pegawai_id')->nullable()->after('id')->constrained('pegawai')->nullOnDelete();
        });
    }
};
