Saya telah memeriksa seluruh codebase. Berikut adalah hasil analisis dan rencana lengkap.

---

## 📊 Hasil Pemeriksaan Pagination

### Backend (API Controllers + Services + Repositories)

| # | Resource | Repository Method | Pagination Type | Status |
|---|----------|-------------------|-----------------|--------|
| 1 | `antrian-apotek` | `paginate()` | Offset-based | ✅ Ada |
| 2 | `antrian-dokter` | `paginate()` | Offset-based | ✅ Ada |
| 3 | `dokter` | `cursorPaginate()` | Cursor-based | ✅ Ada (format meta berbeda) |
| 4 | `obat` | `cursorPaginate()` | Cursor-based | ✅ Ada (format meta berbeda) |
| 5 | `pasien` | `cursorPaginate()` | Cursor-based | ✅ Ada (format meta berbeda) |
| 6 | `pasien-tindakan` | `cursorPaginate()` | Cursor-based | ✅ Ada (format meta berbeda) |
| 7 | `pegawai` | `cursorPaginate()` | Cursor-based | ✅ Ada (format meta berbeda) |
| 8 | `pegawai-ruangan` | `cursorPaginate()` | Cursor-based | ✅ Ada (format meta berbeda) |
| 9 | `pendaftaran-rawat-inap` | `cursorPaginate()` | Cursor-based | ✅ Ada (format meta berbeda) |
| 10 | `resep-detail` | `cursorPaginate()` | Cursor-based | ✅ Ada (format meta berbeda) |
| 11 | `resep-obat` | `cursorPaginate()` | Cursor-based | ✅ Ada (format meta berbeda) |
| 12 | `ruang-rawat-inap` | `cursorPaginate()` | Cursor-based | ✅ Ada (format meta berbeda) |
| 13 | `ruang-tindakan` | `cursorPaginate()` | Cursor-based | ✅ Ada (format meta berbeda) |
| 14 | `spesialisasi` | `cursorPaginate()` | Cursor-based | ✅ Ada (format meta berbeda) |

**Masalah backend:** 12 dari 14 repository menggunakan `cursorPaginate()` yang menghasilkan respons meta dengan format `next_cursor`/`prev_cursor` (bukan `current_page`/`last_page`). Hanya `BaseRepository` (default) dan 2 repository (`AntrianApotek`, `AntrianDokter`) yang menggunakan `paginate()` standar. Ini akan menyebabkan inkonsistensi dengan frontend yang mengharapkan `meta.current_page`, `meta.last_page`.

---

### Frontend (React index.tsx)

| # | Halaman | Pagination Frontend | Status |
|---|---------|---------------------|--------|
| 1 | `antrian-apotek/index.tsx` | ✅ `Pagination` component + page state + meta | Ada |
| 2 | `antrian-dokter/index.tsx` | ✅ `Pagination` component + page state + meta | Ada |
| 3 | `dokter/index.tsx` | ✅ `Pagination` component + page state + meta | Ada |
| 4 | `obat/index.tsx` | ✅ `Pagination` component + page state + meta | Ada |
| 5 | `pasien/index.tsx` | ✅ Manual Prev/Next buttons + page state + meta | Ada |
| 6 | `pasien-tindakan/index.tsx` | ✅ `Pagination` component + page state + meta | Ada |
| 7 | `pegawai/index.tsx` | ✅ `Pagination` component + page state + meta | Ada |
| 8 | `pegawai-ruangan/index.tsx` | ✅ `Pagination` component + page state + meta | Ada |
| 9 | `rawat-inap/index.tsx` (PendaftaranRawatInap) | ❌ **Tidak ada** — tidak ada page parameter, tidak ada meta, tidak ada Pagination component | **BELUM** |
| 10 | `resep-obat/index.tsx` | ✅ `Pagination` component + page state + meta | Ada |
| 11 | `ruang-rawat-inap/index.tsx` | ✅ `Pagination` component + page state + meta | Ada |
| 12 | `ruang-tindakan/index.tsx` | ❌ **Tidak ada** — fetch tanpa parameter page, tidak ada meta, tidak ada Pagination component | **BELUM** |
| 13 | `spesialisasi/index.tsx` | ✅ `Pagination` component + page state + meta | Ada |

---

## 🎯 Ringkasan Masalah

| Layer | Masalah | Jumlah |
|-------|---------|--------|
| Backend | 12 repository menggunakan `cursorPaginate()` (format meta tidak konsisten dengan `paginate()`) | 12 |
| Frontend | `rawat-inap/index.tsx` belum memiliki pagination | 1 |
| Frontend | `ruang-tindakan/index.tsx` belum memiliki pagination | 1 |

---

## 📋 Rencana Implementasi (Plan)

### Fase 1: Standarisasi Backend Pagination

**Tujuan:** Semua repository menggunakan `paginate()` (offset-based) agar format respons konsisten: `data`, `meta.current_page`, `meta.last_page`, `meta.per_page`, `meta.total`.

File yang perlu diubah (12 repository yang menggunakan `cursorPaginate()`):
1. `app\Repositories\DokterRepository.php` — baris 17: `cursorPaginate()` → `paginate()`
2. `app\Repositories\ObatRepository.php` — baris 17: `cursorPaginate()` → `paginate()`
3. `app\Repositories\PasienRepository.php` — baris 17: `cursorPaginate()` → `paginate()`
4. `app\Repositories\PasienTindakanRepository.php` — baris 17: `cursorPaginate()` → `paginate()`
5. `app\Repositories\PegawaiRepository.php` — baris 17: `cursorPaginate()` → `paginate()`
6. `app\Repositories\PegawaiRuanganRepository.php` — baris 17: `cursorPaginate()` → `paginate()`
7. `app\Repositories\PendaftaranRawatInapRepository.php` — baris 17: `cursorPaginate()` → `paginate()`
8. `app\Repositories\ResepDetailRepository.php` — baris 23: `cursorPaginate()` → `paginate()`
9. `app\Repositories\ResepObatRepository.php` — baris 23: `cursorPaginate()` → `paginate()`
10. `app\Repositories\RuangRawatInapRepository.php` — baris 17: `cursorPaginate()` → `paginate()`
11. `app\Repositories\RuangTindakanRepository.php` — baris 17: `cursorPaginate()` → `paginate()`
12. `app\Repositories\SpesialisasiRepository.php` — baris 17: `cursorPaginate()` → `paginate()`

### Fase 2: Frontend Pagination — `rawat-inap/index.tsx`

**File:** `resources\js\pages\rawat-inap\index.tsx`

Perubahan:
1. Tambah state `page` dan `meta` (PaginationMeta)
2. Tambah parameter `page` di URLSearchParams saat fetch
3. Handle response `json.meta` atau `json.current_page` untuk set meta
4. Tambah komponen `<Pagination />` di bawah tabel saat `meta.last_page > 1`
5. Impor `Pagination` dari `@/components/shared/Pagination`

### Fase 3: Frontend Pagination — `ruang-tindakan/index.tsx`

**File:** `resources\js\pages\ruang-tindakan/index.tsx`

Perubahan:
1. Tambah state `page` dan `meta` (PaginationMeta)
2. Tambah parameter `page` di URL saat fetch (`/api/ruang-tindakan?page=1`)
3. Handle response `json.meta` atau `json.current_page` untuk set meta
4. Tambah komponen `<Pagination />` di bawah card grid saat `meta.last_page > 1`
5. Impor `Pagination` dari `@/components/shared/Pagination`

---

### Estimasi Usaha

| Fase | File yang diubah | Estimasi |
|------|-----------------|----------|
| Fase 1 | 12 repository files | ~30 menit |
| Fase 2 | 1 frontend file | ~20 menit |
| Fase 3 | 1 frontend file | ~20 menit |
| **Total** | **14 files** | **~70 menit** |

---

**Apakah rencana ini sudah sesuai dengan yang Anda inginkan?** Jika ya, silakan toggle ke **Act mode** dan saya akan langsung menerapkan semua perubahan.