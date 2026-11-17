Saya telah menganalisis secara menyeluruh struktur aplikasi **Sistem Informasi Rumah Sakit (SIRS)** ini. Berikut adalah hasil analisis dan rekomendasi apa yang perlu ditambahkan.

---

## 📊 Ringkasan Aplikasi Saat Ini

| Aspek | Detail |
|-------|--------|
| **Framework** | Laravel 12 |
| **Frontend** | Inertia.js + React + TypeScript |
| **Auth** | Laravel Sanctum + Breeze-style controllers |
| **Database** | SQLite (migrations + seeders lengkap) |
| **Pattern** | Repository-Service pattern |
| **Testing** | Pest PHP (terdapat test Auth & Settings) |
| **Modules** | 14 modul (Pasien, Dokter, Obat, Antrian, Resep, Rawat Inap, dll) |

Struktur `app/` sudah rapi dengan pemisahan concern yang baik: `Helpers`, `Http` (Controllers, Requests, Resources, Middleware), `Models`, `Providers`, `Repositories`, `Services`.

---

## 🎯 Apa yang Perlu Ditambahkan (Prioritas Tinggi hingga Rendah)

### 1. Repository & Service Interfaces (Penting)
Saat ini Repository dan Service menggunakan **concrete class** langsung. Tanpa interface, sulit untuk mock dalam unit test dan melakukan swap implementasi.

**Tambahkan:**
- `app/Repositories/Interfaces/RepositoryInterface.php` (antara dasar)
- `app/Repositories/Interfaces/PasienRepositoryInterface.php` (per modul)
- `app/Services/Interfaces/PasienServiceInterface.php` (per modul)
- Binding di `AppServiceProvider::$this->app->bind(...)`

### 2. Base Repository & Base Service (Penting)
Setiap Repository dan Service memiliki method CRUD yang identik (`getAll`, `getById`, `create`, `update`, `delete`). Ini menyebabkan duplikasi kode besar.

**Tambahkan:**
- `app/Repositories/BaseRepository.php` — abstract class dengan method CRUD generik
- `app/Services/BaseService.php` — abstract class yang delegasi ke BaseRepository
- Semua Repository/Service konkret me-extend base class

### 3. Model Factories untuk Semua Model (Penting)
Hanya `UserFactory` yang ada. Untuk testing dan seeding yang lebih realistis, butuh factory untuk semua 14 model.

**Tambahkan factory untuk:** Pasien, Dokter, Pegawai, Obat, Spesialisasi, AntrianDokter, AntrianApotek, RuangTindakan, PasienTindakan, RuangRawatInap, PegawaiRuangan, ResepObat, ResepDetail, PendaftaranRawatInap

### 4. Authorization Policies (Penting)
Tidak ada Policy untuk otorisasi model-level (siapa yang boleh edit/hapus data pasien, dll). Saat ini hanya middleware `auth` tanpa pengecekan role/permission.

**Tambahkan:**
- `app/Policies/PasienPolicy.php`, `DokterPolicy.php`, dll.
- Registrasi di `AuthServiceProvider`
- Middleware role (misal: `role:admin`, `role:dokter`, `role:apoteker`)

### 5. Role-Based Access Control Middleware (Penting)
`RoleController` ada tapi kosong. Aplikasi rumah sakit butuh pembagian role: Admin, Dokter, Perawat, Apoteker, Pegawai Administrasi.

**Tambahkan:**
- `app/Http/Middleware/CheckRole.php`
- Integrasi dengan tabel roles (sudah ada `RoleSeeder` dan `RoleController`)

### 6. Exception Handler untuk API (Penting)
Controller API menangkap `ModelNotFoundException` secara manual di setiap method. Tidak ada konsistensi dalam format respons error API.

**Tambahkan:**
- Override `render()` di `app/Exceptions/Handler.php` untuk format JSON standar
- Custom exception classes (misal: `NotFoundException`, `ValidationException`)

### 7. Tests yang Lebih Komprehensif (Penting)
Hanya ada test untuk Auth, Settings, dan satu test AntrianApotek. Belum ada test untuk 13 modul lainnya.

**Tambahkan:**
- `tests/Feature/Api/PasienTest.php` (dan per modul)
- `tests/Unit/Services/PasienServiceTest.php`
- `tests/Unit/Repositories/PasienRepositoryTest.php`

### 8. API Documentation / OpenAPI (Sedang)
Tidak ada dokumentasi API. Frontend dan developer sulit mengetahui endpoint yang tersedia.

**Tambahkan:**
- `darkaonline/l5-swagger` atau `l5-swagger` untuk Swagger UI
- Annotasi `@OA\` pada Controller atau route

### 9. Model Observers / Audit Trail (Sedang)
Tidak ada pencatatan siapa yang mengubah data kapan (audit log). Penting untuk aplikasi medis.

**Tambahkan:**
- `app/Observers/PasienObserver.php` (created, updated, deleted)
- Tabel `activity_log` atau gunakan paket `spatie/laravel-activitylog`

### 10. Queue Jobs & Mail Notifications (Sedang)
Tidak ada background job. Notifikasi email (janji temu, pengingat obat) diproses sinkron.

**Tambahkan:**
- `app/Jobs/SendAppointmentReminder.php`
- `app/Mail/AppointmentReminder.php`
- Konfigurasi queue (database atau redis)

### 11. File Uploads (Sedang)
Tidak ada penanganan upload file (foto dokter, dokumen pasien, resep scan, dll).

**Tambahkan:**
- `app/Http/Requests/FileUploadRequest.php`
- Service untuk menyimpan file ke storage (local/s3)
- Validasi tipe dan ukuran file

### 12. API Versioning & Rate Limiting (Sedang)
API tidak di-versioning dan tidak ada rate limiting, rentan terhadap abuse.

**Tambahkan:**
- Prefix `/api/v1/` pada `routes/api.php`
- `throttle` middleware pada API routes
- `api.php` dengan `Route::prefix('v1')`

### 13. Advanced Search & Filtering (Sedang)
Hanya cursor paginate sederhana. Tidak ada search, filter, atau sort yang fleksibel.

**Tambahkan:**
- Query parameter `?search=`, `?filter=`, `?sort=` pada Repository
- Scopes pada Model (misal: `scopeSearch()`, `scopeFilterByDate()`)

### 14. Soft Delete Restore (Rendah)
Model menggunakan `SoftDeletes` tapi tidak ada fitur restore data yang sudah dihapus.

**Tambahkan:**
- Method `restore(int $id)` di Repository & Service
- Route dan Controller untuk restore

### 15. Dashboard Statistics (Rendah)
Halaman dashboard kosong (hanya Inertia render `dashboard`).

**Tambahkan:**
- Statistik jumlah pasien hari ini, antrian menunggu, obat habis, dll.
- Widget di halaman dashboard

### 16. Export/Import (Rendah)
Tidak ada fitur export ke Excel/PDF atau import dari CSV/Excel.

**Tambahkan:**
- `maatwebsite/excel` untuk export/import
- Controller method `export()`, `import()`

### 17. Localization / i18n (Rendah)
Pesan validasi sudah dalam Bahasa Indonesia tapi hardcoded di `messages()`. Belum ada struktur `lang/`.

**Tambahkan:**
- `resources/lang/id_ID/validation.php`
- `resources/lang/id_ID/messages.php`
- Gunakan `__()` helper di kontroller

### 18. Docker & CI/CD (Rendah)
Tidak ada `Dockerfile`, `docker-compose.yml`, atau pipeline CI.

**Tambahkan:**
- `Dockerfile` untuk PHP + Laravel
- `docker-compose.yml` (app, mysql, redis)
- `.github/workflows/ci.yml` (Pest + Pint)

### 19. Health Check Endpoint (Rendah)
Tidak ada endpoint untuk monitoring keesehatan aplikasi.

**Tambahkan:**
- `GET /health` yang memeriksa database connection, cache, queue

### 20. API Resource Consistency (Rendah)
`PasienResource` hanya memanggil `parent::toArray()` tanpa transformasi field. Harus konsisten dengan resource lain.

**Tambahkan:**
- Lengkapi `toArray()` di semua Resource dengan field yang diinginkan
- Gunakan `when()` untuk conditional field

---

## 📋 Prioritas Implementasi Direkomendasikan

| Prioritas | Item | Alasan |
|-----------|------|--------|
| **P1 (Critical)** | Repository & Service Interfaces | Testability & decoupling |
| **P1 (Critical)** | Base Repository & Base Service | Eliminasi duplikasi kode |
| **P1 (Critical)** | Model Factories (seluruh model) | Testing & seeding |
| **P2 (High)** | Authorization Policies | Keamanan & otorisasi |
| **P2 (High)** | Role Middleware | Akses berbasis peran |
| **P2 (High)** | Comprehensive Tests | Kualitas & regresi |
| **P3 (Medium)** | Exception Handler (API) | Konsistensi error response |
| **P3 (Medium)** | API Documentation | Developer experience |
| **P3 (Medium)** | Audit Trail / Observers | Compliance medis |
| **P4 (Low)** | Queue Jobs & Mail | Background processing |
| **P4 (Low)** | File Uploads | Dokumentasi medis |
| **P5 (Optional)** | Docker, CI/CD, Export, i18n | Enhancement |

---

## 🔍 Contoh Implementasi Base Repository

```php
// app/Repositories/BaseRepository.php
namespace App\Repositories;

use Illuminate\Database\Eloquent\Model;

abstract class BaseRepository
{
    protected Model $model;

    public function getAll(array $fields = ['*'], int $perPage = 15)
    {
        return $this->model->select($fields)->latest()->cursorPaginate($perPage);
    }

    public function getById(int $id, array $fields = ['*'])
    {
        return $this->model->select($fields)->findOrFail($id);
    }

    public function create(array $data)
    {
        return $this->model->create($data);
    }

    public function update(int $id, array $data)
    {
        $record = $this->model->findOrFail($id);
        $record->update($data);
        return $record;
    }

    public function delete(int $id)
    {
        return $this->model->findOrFail($id)->delete();
    }
}
```

---

Jika Anda setuju dengan rencana ini, saya dapat membantu mengimplementasikan items-by-items, mulai dari yang prioritas tertinggi (Interfaces, Base Repository/Service, dan Model Factories). Silakan toggle ke **Act mode** jika ingin saya mulai mengimplementasikan.