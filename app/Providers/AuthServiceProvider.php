<?php

namespace App\Providers;

use App\Models\AntrianApotek;
use App\Models\AntrianDokter;
use App\Models\Dokter;
use App\Models\Obat;
use App\Models\Pegawai;
use App\Models\ResepObat;
use App\Policies\AntrianApotekPolicy;
use App\Policies\AntrianDokterPolicy;
use App\Policies\DokterPolicy;
use App\Policies\ObatPolicy;
use App\Policies\PasienPolicy;
use App\Policies\PegawaiPolicy;
use App\Policies\ResepObatPolicy;
use Illuminate\Foundation\Support\Providers\AuthServiceProvider as ServiceProvider;

class AuthServiceProvider extends ServiceProvider
{
    /**
     * The model to policy mappings for the application.
     *
     * @var array<class-string, class-string>
     */
    protected $policies = [
        Pegawai::class => \App\Policies\UserPolicy::class,
        Pasien::class => PasienPolicy::class,
        Dokter::class => DokterPolicy::class,
        Obat::class => ObatPolicy::class,
        AntrianDokter::class => AntrianDokterPolicy::class,
        AntrianApotek::class => AntrianApotekPolicy::class,
        ResepObat::class => ResepObatPolicy::class,
        Pegawai::class => PegawaiPolicy::class,
    ];

    /**
     * Register any authentication / authorization services.
     */
    public function boot(): void
    {
        $this->registerPolicies();

        // Define Gates for role-based checks
        \Illuminate\Support\Facades\Gate::define('isAdmin', function (Pegawai $pegawai) {
            return $pegawai->isAdmin();
        });

        \Illuminate\Support\Facades\Gate::define('isDokter', function (Pegawai $pegawai) {
            return $pegawai->hasRole('Dokter');
        });

        \Illuminate\Support\Facades\Gate::define('isApoteker', function (Pegawai $pegawai) {
            return $pegawai->hasRole('Apoteker');
        });

        \Illuminate\Support\Facades\Gate::define('isPerawat', function (Pegawai $pegawai) {
            return $pegawai->hasRole('Perawat');
        });

        \Illuminate\Support\Facades\Gate::define('isAdministrasi', function (Pegawai $pegawai) {
            return $pegawai->hasRole('Administrasi');
        });
    }
}