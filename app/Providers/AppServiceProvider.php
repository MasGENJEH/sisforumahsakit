<?php

namespace App\Providers;

use App\Repositories\Interfaces\DokterRepositoryInterface;
use App\Repositories\Interfaces\PasienRepositoryInterface;
use App\Repositories\DokterRepository;
use App\Repositories\PasienRepository;
use App\Services\Interfaces\DokterServiceInterface;
use App\Services\Interfaces\PasienServiceInterface;
use App\Services\DokterService;
use App\Services\PasienService;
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
        $this->app->bind(PasienServiceInterface::class, PasienService::class);
        $this->app->bind(DokterServiceInterface::class, DokterService::class);
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        //
    }
}
