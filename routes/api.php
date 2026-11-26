<?php

use App\Http\Controllers\Api\AntrianApotekController;
use App\Http\Controllers\Api\AntrianDokterController;
use App\Http\Controllers\Api\DashboardDokterController;
use App\Http\Controllers\Api\DisplayController;
use App\Http\Controllers\Api\DokterController;
use App\Http\Controllers\Api\ObatController;
use App\Http\Controllers\Api\PasienController;
use App\Http\Controllers\Api\PasienTindakanController;
use App\Http\Controllers\Api\PegawaiController;
use App\Http\Controllers\Api\PegawaiRuanganController;
use App\Http\Controllers\Api\PendaftaranRawatInapController;
use App\Http\Controllers\Api\ResepDetailController;
use App\Http\Controllers\Api\ResepObatController;
use App\Http\Controllers\Api\RuangRawatInapController;
use App\Http\Controllers\Api\RuangTindakanController;
use App\Http\Controllers\Api\SpesialisasiController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

// Display Publik (Tanpa Auth)
Route::prefix('display')->group(function () {
    Route::get('poli/semua', [DisplayController::class, 'displayPoliSemua']);
    Route::get('poli', [DisplayController::class, 'displayPoli']);
    Route::get('apotek', [DisplayController::class, 'displayApotek']);
});

// Dashboard Dokter & Antrian Calling Actions (Dokter & Admin)
Route::middleware(['web', 'role:Dokter,Admin'])->group(function () {
    Route::get('dashboard-dokter', [DashboardDokterController::class, 'index']);
    Route::patch('antrian-dokter/{id}/panggil', [DashboardDokterController::class, 'panggil']);
    Route::patch('antrian-dokter/{id}/mulai-periksa', [DashboardDokterController::class, 'mulaiPeriksa']);
    Route::patch('antrian-dokter/{id}/lewati', [DashboardDokterController::class, 'lewati']);
    Route::patch('antrian-dokter/{id}/selesai', [DashboardDokterController::class, 'selesai']);
});

Route::middleware('web')->group(function () {
    Route::apiResource('pasien', PasienController::class);
    Route::apiResource('dokter', DokterController::class);
    Route::apiResource('pegawai', PegawaiController::class);
    Route::apiResource('obat', ObatController::class);
    Route::apiResource('antrian-dokter', AntrianDokterController::class);
    Route::apiResource('spesialisasi', SpesialisasiController::class);
    Route::get('ruang-rawat-inap/summary', [RuangRawatInapController::class, 'summary']);
    Route::apiResource('ruang-rawat-inap', RuangRawatInapController::class);
    Route::apiResource('pasien-tindakan', PasienTindakanController::class);
    Route::apiResource('ruang-tindakan', RuangTindakanController::class);
    Route::apiResource('pegawai-ruangan', PegawaiRuanganController::class);
    Route::apiResource('resep-obat', ResepObatController::class);
    Route::apiResource('resep-detail', ResepDetailController::class);
    Route::apiResource('antrian-apotek', AntrianApotekController::class);
    Route::apiResource('pendaftaran-rawat-inap', PendaftaranRawatInapController::class);
});
