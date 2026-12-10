# Paradise Hospital - Authentication Redirect Configuration

## Perubahan yang Dilakukan

### 1. Custom Authenticate Middleware
**File baru:** `app/Http/Middleware/Authenticate.php`

Middleware ini mengatur agar user yang belum login (unauthenticated) akan diarahkan ke halaman login Paradise Hospital, bukan ke halaman default Laravel.

```php
protected function redirectTo(Request $request): ?string
{
    return $request->expectsJson() ? null : route('login');
}
```

### 2. Update Bootstrap Configuration
**File diubah:** `bootstrap/app.php`

Menambahkan konfigurasi redirect untuk guest users:

```php
$middleware->redirectGuestsTo(fn () => route('login'));
```

### 3. Update Homepage Route
**File diubah:** `routes/web.php`

Homepage (/) sekarang akan:
- **Jika sudah login:** Redirect ke `dashboard`
- **Jika belum login:** Redirect ke `login`

```php
Route::get('/', function () {
    if (auth()->check()) {
        return redirect()->route('dashboard');
    }
    return redirect()->route('login');
})->name('home');
```

## Behavior Aplikasi Sekarang

### User Belum Login (Guest):
1. Akses `/` → Redirect ke `/login` (Paradise Hospital login page)
2. Akses `/dashboard` → Redirect ke `/login`
3. Akses route dengan middleware `auth` → Redirect ke `/login`

### User Sudah Login:
1. Akses `/` → Redirect ke `/dashboard`
2. Akses `/login` → Redirect ke halaman sebelumnya atau dashboard
3. Akses route dengan middleware `auth` → Allowed

### Public Routes (Tanpa Autentikasi):
- `/display/poli/{dokter_id?}` - Display antrian poli
- `/display/apotek` - Display antrian apotek

## Testing

### Test 1: Guest User
```bash
# Buka browser dalam incognito/private mode
# Akses: http://localhost:8000/
# Expected: Redirect ke http://localhost:8000/login (Paradise Hospital)
```

### Test 2: Protected Route
```bash
# Tanpa login, akses: http://localhost:8000/dashboard
# Expected: Redirect ke http://localhost:8000/login
```

### Test 3: Authenticated User
```bash
# Login terlebih dahulu
# Akses: http://localhost:8000/
# Expected: Redirect ke http://localhost:8000/dashboard
```

## Struktur File

```
app/Http/Middleware/
└── Authenticate.php (new)

bootstrap/
└── app.php (updated)

routes/
└── web.php (updated)
```

## Route Cache

Jika ada perubahan route, jangan lupa clear cache:
```bash
php artisan route:clear
php artisan route:cache  # Optional untuk production
```

---

**Update Date:** 2026-12-01
**Version:** 1.1.0
