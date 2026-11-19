<?php

use App\Http\Controllers\Api\AntrianApotekController;
use App\Http\Controllers\Api\AntrianDokterController;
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
