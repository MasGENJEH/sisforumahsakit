<?php

namespace App\Providers;

use App\Repositories\AntrianApotekRepository;
use App\Repositories\AntrianDokterRepository;
use App\Repositories\DokterRepository;
use App\Repositories\Interfaces\AntrianApotekRepositoryInterface;
use App\Repositories\Interfaces\AntrianDokterRepositoryInterface;
use App\Repositories\Interfaces\DokterRepositoryInterface;
use App\Repositories\Interfaces\ObatRepositoryInterface;
use App\Repositories\Interfaces\PasienRepositoryInterface;
use App\Repositories\Interfaces\PasienTindakanRepositoryInterface;
use App\Repositories\Interfaces\PegawaiRepositoryInterface;
use App\Repositories\Interfaces\PegawaiRuanganRepositoryInterface;
use App\Repositories\Interfaces\PendaftaranRawatInapRepositoryInterface;
use App\Repositories\Interfaces\ResepDetailRepositoryInterface;
use App\Repositories\Interfaces\ResepObatRepositoryInterface;
use App\Repositories\Interfaces\RuangRawatInapRepositoryInterface;
use App\Repositories\Interfaces\RuangTindakanRepositoryInterface;
use App\Repositories\Interfaces\SpesialisasiRepositoryInterface;
use App\Repositories\ObatRepository;
use App\Repositories\PasienRepository;
use App\Repositories\PasienTindakanRepository;
use App\Repositories\PegawaiRepository;
use App\Repositories\PegawaiRuanganRepository;
use App\Repositories\PendaftaranRawatInapRepository;
use App\Repositories\ResepDetailRepository;
use App\Repositories\ResepObatRepository;
use App\Repositories\RuangRawatInapRepository;
use App\Repositories\RuangTindakanRepository;
use App\Repositories\SpesialisasiRepository;
use App\Services\AntrianApotekService;
use App\Services\AntrianDokterService;
use App\Services\DokterService;
use App\Services\Interfaces\AntrianApotekServiceInterface;
use App\Services\Interfaces\AntrianDokterServiceInterface;
use App\Services\Interfaces\DokterServiceInterface;
use App\Services\Interfaces\ObatServiceInterface;
use App\Services\Interfaces\PasienServiceInterface;
use App\Services\Interfaces\PasienTindakanServiceInterface;
use App\Services\Interfaces\PegawaiRuanganServiceInterface;
use App\Services\Interfaces\PegawaiServiceInterface;
use App\Services\Interfaces\PendaftaranRawatInapServiceInterface;
use App\Services\Interfaces\ResepDetailServiceInterface;
use App\Services\Interfaces\ResepObatServiceInterface;
use App\Services\Interfaces\RuangRawatInapServiceInterface;
use App\Services\Interfaces\RuangTindakanServiceInterface;
use App\Services\Interfaces\SpesialisasiServiceInterface;
use App\Services\ObatService;
use App\Services\PasienService;
use App\Services\PasienTindakanService;
use App\Services\PegawaiRuanganService;
use App\Services\PegawaiService;
use App\Services\PendaftaranRawatInapService;
use App\Services\ResepDetailService;
use App\Services\ResepObatService;
use App\Services\RuangRawatInapService;
use App\Services\RuangTindakanService;
use App\Services\SpesialisasiService;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // Repository Bindings
        $this->app->bind(AntrianApotekRepositoryInterface::class, AntrianApotekRepository::class);
        $this->app->bind(AntrianDokterRepositoryInterface::class, AntrianDokterRepository::class);
        $this->app->bind(DokterRepositoryInterface::class, DokterRepository::class);
        $this->app->bind(ObatRepositoryInterface::class, ObatRepository::class);
        $this->app->bind(PasienRepositoryInterface::class, PasienRepository::class);
        $this->app->bind(PasienTindakanRepositoryInterface::class, PasienTindakanRepository::class);
        $this->app->bind(PegawaiRepositoryInterface::class, PegawaiRepository::class);
        $this->app->bind(PegawaiRuanganRepositoryInterface::class, PegawaiRuanganRepository::class);
        $this->app->bind(PendaftaranRawatInapRepositoryInterface::class, PendaftaranRawatInapRepository::class);
        $this->app->bind(ResepDetailRepositoryInterface::class, ResepDetailRepository::class);
        $this->app->bind(ResepObatRepositoryInterface::class, ResepObatRepository::class);
        $this->app->bind(RuangRawatInapRepositoryInterface::class, RuangRawatInapRepository::class);
        $this->app->bind(RuangTindakanRepositoryInterface::class, RuangTindakanRepository::class);
        $this->app->bind(SpesialisasiRepositoryInterface::class, SpesialisasiRepository::class);

        // Service Bindings
        $this->app->bind(AntrianApotekServiceInterface::class, AntrianApotekService::class);
        $this->app->bind(AntrianDokterServiceInterface::class, AntrianDokterService::class);
        $this->app->bind(DokterServiceInterface::class, DokterService::class);
        $this->app->bind(ObatServiceInterface::class, ObatService::class);
        $this->app->bind(PasienServiceInterface::class, PasienService::class);
        $this->app->bind(PasienTindakanServiceInterface::class, PasienTindakanService::class);
        $this->app->bind(PegawaiServiceInterface::class, PegawaiService::class);
        $this->app->bind(PegawaiRuanganServiceInterface::class, PegawaiRuanganService::class);
        $this->app->bind(PendaftaranRawatInapServiceInterface::class, PendaftaranRawatInapService::class);
        $this->app->bind(ResepDetailServiceInterface::class, ResepDetailService::class);
        $this->app->bind(ResepObatServiceInterface::class, ResepObatService::class);
        $this->app->bind(RuangRawatInapServiceInterface::class, RuangRawatInapService::class);
        $this->app->bind(RuangTindakanServiceInterface::class, RuangTindakanService::class);
        $this->app->bind(SpesialisasiServiceInterface::class, SpesialisasiService::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        //
    }
}
