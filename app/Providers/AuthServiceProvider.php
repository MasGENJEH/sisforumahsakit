<?php

namespace App\Providers;

use App\Models\AntrianApotek;
use App\Models\AntrianDokter;
use App\Models\Dokter;
use App\Models\Obat;
use App\Models\Pasien;
use App\Models\PasienTindakan;
use App\Models\Pegawai;
use App\Models\PegawaiRuangan;
use App\Models\PendaftaranRawatInap;
use App\Models\ResepDetail;
use App\Models\ResepObat;
use App\Models\RuangRawatInap;
use App\Models\RuangTindakan;
use App\Models\Spesialisasi;
use App\Models\User;
use App\Policies\UserPolicy;
use App\Policies\AntrianApotekPolicy;
use App\Policies\AntrianDokterPolicy;
use App\Policies\DokterPolicy;
use App\Policies\ObatPolicy;
use App\Policies\PasienPolicy;
use App\Policies\PasienTindakanPolicy;
use App\Policies\PegawaiPolicy;
use App\Policies\PegawaiRuanganPolicy;
use App\Policies\PendaftaranRawatInapPolicy;
use App\Policies\ResepDetailPolicy;
use App\Policies\ResepObatPolicy;
use App\Policies\RuangRawatInapPolicy;
use App\Policies\RuangTindakanPolicy;
use App\Policies\SpesialisasiPolicy;
use Illuminate\Support\Facades\Gate;
use Illuminate\Foundation\Support\Providers\AuthServiceProvider as ServiceProvider;

class AuthServiceProvider extends ServiceProvider
{
    /**
     * The model to policy mappings for the application.
     *
     * @var array<class-string, class-string>
     */
    protected $policies = [
        User::class => UserPolicy::class,
        Pasien::class => PasienPolicy::class,
        Dokter::class => DokterPolicy::class,
        Obat::class => ObatPolicy::class,
        AntrianDokter::class => AntrianDokterPolicy::class,
        AntrianApotek::class => AntrianApotekPolicy::class,
        ResepObat::class => ResepObatPolicy::class,
        Pegawai::class => PegawaiPolicy::class,
        Spesialisasi::class => SpesialisasiPolicy::class,
        RuangRawatInap::class => RuangRawatInapPolicy::class,
        RuangTindakan::class => RuangTindakanPolicy::class,
        PasienTindakan::class => PasienTindakanPolicy::class,
        PegawaiRuangan::class => PegawaiRuanganPolicy::class,
        ResepDetail::class => ResepDetailPolicy::class,
        PendaftaranRawatInap::class => PendaftaranRawatInapPolicy::class,
    ];

    /**
     * Register any authentication / authorization services.
     */
    public function boot(): void
    {
        $this->registerPolicies();

        // Define Gates for role-based checks
        Gate::define('isAdmin', function (User $user) {
            return $user->isAdmin();
        });

        Gate::define('isDokter', function (User $user) {
            return $user->hasRole('Dokter');
        });

        Gate::define('isApoteker', function (User $user) {
            return $user->hasRole('Apoteker');
        });

        Gate::define('isPerawat', function (User $user) {
            return $user->hasRole('Perawat');
        });

        Gate::define('isAdministrasi', function (User $user) {
            return $user->hasRole('Administrasi');
        });

        Gate::define('isResepsionis', function (User $user) {
            return $user->hasRole('Resepsionis');
        });
    }
}
