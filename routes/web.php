<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    if (auth()->check()) {
        return redirect()->route('dashboard');
    }
    return redirect()->route('login');
})->name('home');

// Display Publik (Tanpa Autentikasi)
Route::get('display/poli/{dokter_id?}', fn ($dokter_id = null) => Inertia::render('display/poli', ['dokterId' => $dokter_id]))->name('display.poli');
Route::get('display/apotek', fn () => Inertia::render('display/apotek'))->name('display.apotek');

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');

    // Dashboard Dokter (Khusus Dokter & Admin)
    Route::get('dashboard-dokter', fn () => Inertia::render('dashboard-dokter/index'))
        ->middleware('role:Dokter')
        ->name('dashboard-dokter.index');

    // Pasien
    Route::get('pasien', fn () => Inertia::render('pasien/index'))->name('pasien.index');
    Route::get('pasien/tambah', fn () => Inertia::render('pasien/tambah'))->name('pasien.tambah');
    Route::get('pasien/{id}/edit', fn ($id) => Inertia::render('pasien/edit', ['id' => $id]))->name('pasien.edit');

    // Dokter
    Route::get('dokter', fn () => Inertia::render('dokter/index'))->name('dokter.index');
    Route::get('dokter/tambah', fn () => Inertia::render('dokter/tambah'))->name('dokter.tambah');
    Route::get('dokter/{id}/edit', fn ($id) => Inertia::render('dokter/edit', ['id' => $id]))->name('dokter.edit');

    // Spesialisasi
    Route::get('spesialisasi', fn () => Inertia::render('spesialisasi/index'))->name('spesialisasi.index');
    Route::get('spesialisasi/tambah', fn () => Inertia::render('spesialisasi/tambah'))->name('spesialisasi.tambah');
    Route::get('spesialisasi/{id}/edit', fn ($id) => Inertia::render('spesialisasi/edit', ['id' => $id]))->name('spesialisasi.edit');

    // Pegawai
    Route::get('pegawai', fn () => Inertia::render('pegawai/index'))->name('pegawai.index');
    Route::get('pegawai/tambah', fn () => Inertia::render('pegawai/tambah'))->name('pegawai.tambah');
    Route::get('pegawai/{id}/edit', fn ($id) => Inertia::render('pegawai/edit', ['id' => $id]))->name('pegawai.edit');

    // Obat
    Route::get('obat', fn () => Inertia::render('obat/index'))->name('obat.index');
    Route::get('obat/tambah', fn () => Inertia::render('obat/tambah'))->name('obat.tambah');
    Route::get('obat/{id}/edit', fn ($id) => Inertia::render('obat/edit', ['id' => $id]))->name('obat.edit');

    // Antrian Dokter
    Route::get('antrian-dokter', fn () => Inertia::render('antrian-dokter/index'))->name('antrian-dokter.index');
    Route::get('antrian-dokter/tambah', fn () => Inertia::render('antrian-dokter/tambah'))->name('antrian-dokter.tambah');
    Route::get('antrian-dokter/{id}', fn ($id) => Inertia::render('antrian-dokter/detail', ['id' => $id]))->name('antrian-dokter.show');

    // Resep Obat
    Route::get('resep-obat', fn () => Inertia::render('resep-obat/index'))->name('resep-obat.index');
    Route::get('resep-obat/{id}', fn ($id) => Inertia::render('resep-obat/detail', ['id' => $id]))->name('resep-obat.show');

    // Antrian Apotek
    Route::get('antrian-apotek', fn () => Inertia::render('antrian-apotek/index'))->name('antrian-apotek.index');
    Route::get('antrian-apotek/{id}', fn ($id) => Inertia::render('antrian-apotek/detail', ['id' => $id]))->name('antrian-apotek.show');

    // Ruang Tindakan
    Route::get('ruang-tindakan', fn () => Inertia::render('ruang-tindakan/index'))->name('ruang-tindakan.index');
    Route::get('ruang-tindakan/tambah', fn () => Inertia::render('ruang-tindakan/tambah'))->name('ruang-tindakan.tambah');
    Route::get('ruang-tindakan/{id}/edit', fn ($id) => Inertia::render('ruang-tindakan/edit', ['id' => $id]))->name('ruang-tindakan.edit');

    // Pasien Tindakan
    Route::get('pasien-tindakan', fn () => Inertia::render('pasien-tindakan/index'))->name('pasien-tindakan.index');
    Route::get('pasien-tindakan/tambah', fn () => Inertia::render('pasien-tindakan/tambah'))->name('pasien-tindakan.tambah');

    // Ruang Rawat Inap
    Route::get('ruang-rawat-inap', fn () => Inertia::render('ruang-rawat-inap/index'))->name('ruang-rawat-inap.index');
    Route::get('ruang-rawat-inap/tambah', fn () => Inertia::render('ruang-rawat-inap/tambah'))->name('ruang-rawat-inap.tambah');
    Route::get('ruang-rawat-inap/{id}/edit', fn ($id) => Inertia::render('ruang-rawat-inap/edit', ['id' => $id]))->name('ruang-rawat-inap.edit');

    // Pegawai Ruangan (Jadwal Shift)
    Route::get('pegawai-ruangan', fn () => Inertia::render('pegawai-ruangan/index'))->name('pegawai-ruangan.index');
    Route::get('pegawai-ruangan/tambah', fn () => Inertia::render('pegawai-ruangan/tambah'))->name('pegawai-ruangan.tambah');

    // Rawat Inap
    Route::get('rawat-inap', fn () => Inertia::render('rawat-inap/index'))->name('rawat-inap.index');
    Route::get('rawat-inap/tambah', fn () => Inertia::render('rawat-inap/tambah'))->name('rawat-inap.tambah');
    Route::get('rawat-inap/{id}', fn ($id) => Inertia::render('rawat-inap/detail', ['id' => $id]))->name('rawat-inap.show');
    Route::get('rawat-inap/{id}/edit', fn ($id) => Inertia::render('rawat-inap/edit', ['id' => $id]))->name('rawat-inap.edit');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
