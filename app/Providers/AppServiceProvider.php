<?php

namespace App\Providers;

use App\Repositories\Interfaces\AntrianDokterRepositoryInterface;
use App\Repositories\Interfaces\DokterRepositoryInterface;
use App\Repositories\Interfaces\PasienRepositoryInterface;
use App\Repositories\Interfaces\PasienTindakanRepositoryInterface;
use App\Repositories\AntrianDokterRepository;
use App\Repositories\DokterRepository;
use App\Repositories\PasienRepository;
use App\Repositories\PasienTindakanRepository;
use App\Services\Interfaces\AntrianDokterServiceInterface;
use App\Services\Interfaces\DokterServiceInterface;
use App\Services\Interfaces\PasienServiceInterface;
use App\Services\Interfaces\PasienTindakanServiceInterface;
use App\Services\AntrianDokterService;
use App\Services\DokterService;
use App\Services\PasienService;
use App\Services\PasienTindakanService;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->bind(PasienRepositoryInterface::class, PasienRepository::class);
        $this->app->bind(DokterRepositoryInterface::class, DokterRepository::class);
        $this->app->bind(AntrianDokterRepositoryInterface::class, AntrianDokterRepository::class);
        $this->app->bind(PasienTindakanRepositoryInterface::class, PasienTindakanRepository::class);
        $this->app->bind(PasienServiceInterface::class, PasienService::class);
        $this->app->bind(DokterServiceInterface::class, DokterService::class);
        $this->app->bind(AntrianDokterServiceInterface::class, AntrianDokterService::class);
        $this->app->bind(PasienTindakanServiceInterface::class, PasienTindakanService::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        //
    }
}
