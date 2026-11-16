# PRD: Sistem Informasi Rumah Sakit (SIRS) — Frontend React

**Versi:** 1.0  
**Tanggal:** 2026-11-16  
**Stack:** React 18, TypeScript, Tailwind CSS v3, React Router v6, TanStack Query v5, React Hook Form + Zod  
**Backend:** Laravel REST API (`/api/*`)

---

## 1. Konteks Produk

SIRS adalah aplikasi web internal untuk staf rumah sakit. Pengguna adalah pegawai terlatih (bukan pasien), bekerja di ruang ber-AC dengan layar desktop atau laptop. Alur kerja mereka cepat dan berulang, bukan eksplorasi. Prioritas desain: **kecepatan operasional, kejelasan status, dan minimnya kesalahan input**.

### Dials (antislop)

| Dial | Nilai | Alasan |
|---|---|---|
| ENERGY | 2 (Balanced) | Aplikasi medis profesional. Terlalu dingin kehilangan urgensi; terlalu ekspresif mengganggu fokus. |
| RHYTHM | 2 (Consistent with breaks) | Tabel dan form dominan, tapi halaman dashboard perlu variasi komposisi. |
| MOTION | 1 (Hover states only) | Data medis tidak butuh animasi. Transisi state cukup dengan fade 150ms. |

### Keputusan Desain Visual (R-31)

| Keputusan | Alasan |
|---|---|
| Warna primer: `#0F766E` (teal-700) | Medis tanpa klise biru rumah sakit generik. Teal membedakan sistem ini dari Linear/Stripe klon. |
| Warna sekunder: `#F8FAFC` (slate-50) background | Putih murni terlalu steril; slate-50 memberi kedalaman tanpa distraksi. |
| Aksen: `#EF4444` (red-500) untuk status kritis/batalkan | Merah adalah bahasa universal untuk urgensi dan batalkan di konteks medis. |
| Tipografi: `Inter` | Keterbacaan tabel pada ukuran kecil. Alasan konkret: jumlah numerik (stok, harga, tarif) terbaca rapi pada tabular-nums Inter. |
| Border radius: `rounded-md` (6px) konsisten | Tidak pill-shaped, tidak kotak kaku. Radius 6px terasa alat bantu kerja, bukan dekorasi. |
| Sidebar navigasi lebar tetap 240px | Pegawai bekerja dengan layar penuh; sidebar persisten lebih cepat dari hamburger menu untuk 8+ modul. |

---

## 2. Peran Pengguna & Akses Halaman

Pegawai login berdasarkan `jabatan` dari tabel `pegawai`.

| Jabatan | Akses Modul |
|---|---|
| **Admin** | Semua modul + manajemen pegawai |
| **Resepsionis** | Pasien, Antrian Dokter, Pendaftaran Rawat Inap |
| **Apoteker** | Antrian Apotek, Resep Obat, Obat |
| **Perawat** | Pasien Tindakan, Pegawai Ruangan, Ruang Rawat Inap |

> Proteksi route dilakukan di frontend dengan context `AuthContext`. Backend tetap menjadi satu-satunya sumber kebenaran untuk otorisasi.

---

## 3. Arsitektur Route

```
/login                          Halaman login pegawai

/dashboard                      Ringkasan operasional harian

/pasien                         Daftar pasien (paginasi)
/pasien/tambah                  Form tambah pasien baru
/pasien/:id                     Detail pasien
/pasien/:id/edit                Form edit pasien

/dokter                         Daftar dokter
/dokter/tambah
/dokter/:id/edit

/spesialisasi                   Daftar spesialisasi
/spesialisasi/tambah
/spesialisasi/:id/edit

/pegawai                        Daftar pegawai (Admin only)
/pegawai/tambah
/pegawai/:id/edit

/obat                           Daftar obat + stok
/obat/tambah
/obat/:id/edit

/antrian-dokter                 Daftar antrian hari ini
/antrian-dokter/tambah
/antrian-dokter/:id             Detail antrian + form diagnosa + resep

/resep-obat                     Daftar resep
/resep-obat/:id                 Detail resep + item obat

/antrian-apotek                 Antrian farmasi hari ini
/antrian-apotek/:id             Detail proses racik obat

/ruang-tindakan                 Daftar ruang tindakan + status
/ruang-tindakan/tambah
/ruang-tindakan/:id/edit

/pasien-tindakan                Log tindakan medis
/pasien-tindakan/tambah
/pasien-tindakan/:id

/ruang-rawat-inap               Peta kamar rawat inap (kelas + kapasitas)
/ruang-rawat-inap/tambah
/ruang-rawat-inap/:id/edit

/pegawai-ruangan                Jadwal shift perawat
/pegawai-ruangan/tambah

/rawat-inap                     Daftar pendaftaran rawat inap aktif
/rawat-inap/tambah
/rawat-inap/:id
```

---

## 4. Komponen Shared (Design System)

### 4.1 Layout Shell

```
+-------------------------------------------------+
|  Sidebar (240px fixed)   |  Main Content Area   |
|  - Logo + nama RS        |  - Page Header       |
|  - Nav per modul         |  - Breadcrumb        |
|  - Info user + logout    |  - Content           |
+-------------------------------------------------+
```

**Sidebar nav items** dirender berdasarkan `jabatan`. Item yang tidak berhak diakses tidak dirender sama sekali (R-24: tidak ada link ke halaman yang tidak ada).

**Mobile (<768px):** sidebar berubah jadi drawer overlay yang bisa dibuka/tutup dengan tombol hamburger di top bar. Tombol min 44px tap target (R-03).

### 4.2 Komponen Wajib

Setiap komponen wajib punya **tiga state** (R-27):

#### `<DataTable>`
- **Loading:** skeleton row 5 baris, lebar kolom proporsional dengan kolom asli
- **Empty:** teks deskriptif spesifik per modul (contoh: "Belum ada pasien terdaftar hari ini") + tombol aksi relevan
- **Error:** pesan error dari API + tombol "Coba lagi"
- **Data:** tabel dengan pagination server-side, sortable header, search field

#### `<StatusBadge>`
Komponen pill kecil untuk field `status` di tiap modul. Warna per nilai status ditentukan eksplisit (bukan generated):

| Status | Warna |
|---|---|
| Menunggu / Menunggu Racik | `bg-amber-100 text-amber-800` |
| Dipanggil / Diproses | `bg-blue-100 text-blue-800` |
| Selesai / Siap Diambil | `bg-teal-100 text-teal-800` |
| Batal / Pemeliharaan | `bg-red-100 text-red-800` |
| Tersedia | `bg-emerald-100 text-emerald-800` |
| Dirawat | `bg-blue-100 text-blue-800` |
| Pulang / Rujuk | `bg-slate-100 text-slate-700` |

#### `<FormInput>`, `<FormSelect>`, `<FormTextarea>`
- Setiap field wajib punya `<label>` visible (R-39)
- Error state: border merah + teks error di bawah field
- Disabled state: `cursor-not-allowed opacity-60`
- Validasi dengan Zod di sisi client, API error ditampilkan per field

#### `<ConfirmModal>`
Modal konfirmasi hapus data. Tutup dengan Escape (R-26). Fokus trap di dalam modal (R-32).

#### `<Toast>` / Notifikasi
Muncul di kanan atas, auto-dismiss 4 detik. Tipe: success, error, info. Tidak blocking.

---

## 5. Spesifikasi Halaman per Modul

### 5.1 Login

**Route:** `/login`  
**Akses:** Publik (redirect ke `/dashboard` jika sudah login)

**Form fields:**
- Email (dari kolom `email` pegawai)
- Password

**Behavior:**
- Submit kirim `POST /api/login` (endpoint auth perlu dibuat di backend)
- Simpan token di `httpOnly cookie` atau `localStorage` tergantung keputusan backend
- Gagal login: tampilkan pesan dari API, field tidak di-reset
- Tidak ada "daftar akun" — pegawai didaftarkan Admin

**State:** Loading saat submit (tombol disable + spinner inline di tombol).

---

### 5.2 Dashboard

**Route:** `/dashboard`  
**Akses:** Semua jabatan (konten berbeda per jabatan)

**Komposisi halaman** (bukan grid seragam, R-05):
- Baris atas: 4 stat card numerik — **Pasien Hari Ini**, **Antrian Dokter Aktif**, **Antrian Apotek Aktif**, **Tempat Rawat Inap Tersedia**. Lebar tidak sama: stat utama lebih besar.
- Baris bawah kiri (60%): Tabel antrian dokter hari ini — no antrian, nama pasien, nama dokter, status. Hanya 10 baris, link "Lihat semua" ke `/antrian-dokter`.
- Baris bawah kanan (40%): Daftar ruang tindakan beserta status (Tersedia/Digunakan/Pemeliharaan).

**State stat cards:** Angka dari API. Jika API gagal, tampilkan `--` bukan 0 (supaya tidak menyesatkan).

**Tidak ada:** grafik, chart, statistik historis, testimonial, logo bar, atau apapun yang tidak dipakai hari ini.

---

### 5.3 Manajemen Pasien

**Route:** `/pasien`

**Kolom tabel:**
| No. RM | NIK | Nama | Tanggal Lahir | Jenis Kelamin | No. HP | Aksi |

**Search:** by nama atau no_rm (query param `?search=`)  
**Pagination:** 5 per halaman (sesuai backend)

**Form Tambah/Edit — field:**
| Field | Input Type | Validasi |
|---|---|---|
| No. RM | text | required, max 15, unique |
| NIK | text | required, 16 digit |
| Nama | text | required, max 100 |
| Tanggal Lahir | date | required, tidak boleh masa depan |
| Jenis Kelamin | radio: Laki-laki / Perempuan | required |
| Alamat | textarea | required |
| No. HP | text | required, max 15 |

**Hapus:** soft delete. Konfirmasi modal sebelum hapus (tampilkan nama pasien di pesan konfirmasi).

---

### 5.4 Manajemen Dokter

**Route:** `/dokter`

**Kolom tabel:**
| SIP | Nama | Spesialisasi | No. HP | Jadwal Praktik | Aksi |

**Form field:**
| Field | Input Type | Catatan |
|---|---|---|
| Spesialisasi | select (dari `/api/spesialisasi`) | Load on mount |
| SIP | text | unique |
| Nama | text | |
| No. HP | text | |
| Jadwal Praktik | checkbox group: Senin-Minggu + jam mulai-selesai | Disimpan sebagai JSON |

Jadwal praktik menggunakan komponen `<JadwalPraktikInput>` khusus: daftar hari dengan toggle + time range per hari aktif.

---

### 5.5 Manajemen Spesialisasi

**Route:** `/spesialisasi`

**Kolom tabel:** Kode, Nama Spesialisasi, Gelar, Aksi

**Form field:** Kode Spesialisasi, Nama Spesialisasi, Gelar (opsional)

---

### 5.6 Manajemen Pegawai

**Route:** `/pegawai` (Admin only)

**Kolom tabel:** NIP, Nama, Jabatan, No. HP, Email, Aksi

**Form field:**
| Field | Catatan |
|---|---|
| NIP | max 20, unique |
| Nama | max 100 |
| Jabatan | select: Admin / Resepsionis / Apoteker / Perawat |
| No. HP | max 15 |
| Email | format email, unique |
| Password | min 8 karakter (hanya di form tambah; edit punya toggle "Ganti password") |

---

### 5.7 Manajemen Obat

**Route:** `/obat`

**Kolom tabel:** Kode Obat, Nama, Kategori, Stok, Harga, Aksi

**Visual stok:** angka stok berwarna merah jika `stok <= 10` (threshold bisa dikonfigurasi lewat constant).

**Filter:** by kategori (dropdown di atas tabel)

**Kategori obat (dari DB):** tablet, sirup, puyer, kapsul, kaplet, salep, injeksi, tetes, inhaler, supositoria, lainnya

**Form field:** Kode Obat, Nama Obat, Kategori (select), Stok (number, min 0), Harga (number desimal, format Rupiah)

---

### 5.8 Antrian Dokter

**Route:** `/antrian-dokter`

**Halaman daftar:**
- Filter tanggal (default: hari ini)
- Filter dokter (select)
- Filter status (select: semua / Menunggu / Dipanggil / Selesai / Batal)
- Kolom: No. Antrian, Nama Pasien, Dokter, Tanggal, Keluhan (truncate 50 char), Status, Aksi

**Tambah antrian — field:**
| Field | Catatan |
|---|---|
| No. Antrian | Auto-generate atau manual (format: misal A001) |
| Pasien | Searchable select dari `/api/pasien` |
| Dokter | Searchable select dari `/api/dokter` |
| Tanggal Kunjungan | date picker, default hari ini |
| Keluhan | textarea |

**Halaman detail antrian (`/antrian-dokter/:id`):**

Halaman ini dipakai dokter untuk mencatat hasil pemeriksaan. Komposisi dua kolom:

Kolom kiri — Info Pasien: Nama, No RM, Keluhan, Tanggal  
Kolom kanan — Form Pemeriksaan: Diagnosa (textarea), Update Status antrian, Resep Obat (tambah item, tabel item + hapus, catatan dokter)

**Alur resep:**
1. Dokter klik "Buat Resep" kirim `POST /api/resep-obat` dengan `antrian_dokter_id`
2. Tambah obat ke resep kirim `POST /api/resep-detail` per item
3. Tiap item: pilih obat (searchable select), jumlah, aturan pakai
4. Setelah resep disimpan, muncul tombol "Kirim ke Apotek" kirim `POST /api/antrian-apotek`

---

### 5.9 Antrian Apotek

**Route:** `/antrian-apotek`

**Halaman daftar:**
- Filter status
- Kolom: No. Antrian Apotek, Nama Pasien, No. Resep, Status, Waktu Mulai, Waktu Selesai, Petugas, Aksi

**Halaman detail (`/antrian-apotek/:id`):**

Kolom kiri — Info Resep: Nama pasien, Catatan dokter, Daftar Obat (read-only dari resep_detail)  
Kolom kanan — Proses Racik: Status (select/update), Petugas yang menangani, Waktu mulai / selesai

Update status mengubah `waktu_mulai` (saat status jadi "Diproses") dan `waktu_selesai` (saat "Selesai") secara otomatis di UI sebelum dikirim ke API.

---

### 5.10 Ruang Tindakan

**Route:** `/ruang-tindakan`

**Tampilan:** Grid card per ruangan (bukan tabel). Tiap card menampilkan: Kode ruang, Nama ruangan, Jenis tindakan, Badge status, Tombol edit.

**Alasan grid card, bukan tabel:** ruang tindakan biasanya sedikit (5-20), dan staf perlu scan status cepat. Card dengan badge berwarna lebih cepat di-scan daripada tabel.

**Form field:** Kode Ruang, Nama Ruangan, Jenis Tindakan, Status

---

### 5.11 Pasien Tindakan

**Route:** `/pasien-tindakan`

**Kolom tabel:** Nama Pasien, Ruang Tindakan, Dokter, Catatan Tindakan (truncate), Waktu Tindakan, Aksi

**Form tambah:**
| Field | Catatan |
|---|---|
| Antrian Dokter | Searchable select (hanya antrian dengan status "Dipanggil"/"Selesai") |
| Ruang Tindakan | Select (hanya ruangan dengan status "Tersedia") |
| Dokter | Auto-fill dari antrian dokter yang dipilih, bisa diubah |
| Catatan Tindakan | textarea |
| Waktu Tindakan | datetime-local, default sekarang |

---

### 5.12 Ruang Rawat Inap

**Route:** `/ruang-rawat-inap`

**Tampilan:** Dua kolom — kiri tabel ruangan, kanan ringkasan kapasitas per kelas.

**Kolom tabel:** Kode, Nama Ruangan, Kelas, Kapasitas, Terisi, Tarif/Hari, Aksi

**Kapasitas visual:** progress bar `terisi/kapasitas` per baris. Merah jika full.

**Form field:** Kode Ruang, Nama Ruangan, Kelas (VVIP/VIP/Kelas 1/Kelas 2/Kelas 3), Kapasitas, Terisi, Tarif per Hari

---

### 5.13 Pegawai Ruangan (Jadwal Shift)

**Route:** `/pegawai-ruangan`

**Tampilan:** Tabel jadwal dengan filter tanggal dan filter ruangan.

**Kolom:** Tanggal Tugas, Pegawai, Ruangan, Shift (Pagi/Siang/Malam), Aksi

**Form tambah:**
| Field | Catatan |
|---|---|
| Pegawai | Select (hanya jabatan Perawat) |
| Ruang Rawat Inap | Select |
| Shift | Select: Pagi / Siang / Malam |
| Tanggal Tugas | date |

---

### 5.14 Pendaftaran Rawat Inap

**Route:** `/rawat-inap`

**Halaman daftar:**
- Filter status (Dirawat / Selesai / Pulang / Rujuk)
- Kolom: Nama Pasien, Ruangan, Kelas, Dokter PJ, Tanggal Masuk, Tanggal Keluar, Status, Aksi

**Form tambah:**
| Field | Catatan |
|---|---|
| Pasien | Searchable select |
| Ruang Rawat Inap | Select (hanya ruangan dengan kapasitas belum penuh) |
| Dokter Penanggung Jawab | Searchable select dari `/api/dokter` |
| Tanggal Masuk | datetime-local |
| Tanggal Keluar | datetime-local, opsional |
| Status | Select: Dirawat / Selesai / Pulang / Rujuk |

**Halaman detail:** info lengkap pendaftaran + tombol update status.

> Catatan: `PendaftaranRawatInapController` di backend masih kosong. Halaman ini dibuat dengan placeholder state dan komentar `// TODO: waiting for API endpoint` (R-38).

---

## 6. State Management

```
AuthContext         -> user, token, jabatan, login(), logout()
TanStack Query      -> semua server state (fetch, cache, mutate)
React Hook Form     -> form state lokal per halaman
```

Tidak menggunakan Redux atau Zustand — kompleksitas aplikasi tidak membutuhkannya.

---

## 7. Penanganan Error Global

- **401 Unauthorized:** intercept di Axios instance, redirect ke `/login`, clear token
- **403 Forbidden:** halaman "Akses Ditolak" dengan tombol kembali
- **404 Not Found:** halaman 404 dengan navigasi kembali
- **422 Validation Error:** field error ditampilkan di bawah input masing-masing
- **500 Server Error:** Toast error global + log ke console (tidak tampilkan detail teknis ke user)
- **Network Error:** Toast "Koneksi gagal. Periksa jaringan Anda."

---

## 8. Spesifikasi Aksesibilitas (R-32, R-39)

- Semua interactive element punya `cursor: pointer`; disabled punya `cursor-not-allowed`
- Semua form field punya `<label>` visible yang ter-link via `htmlFor`
- Icon-only button punya `aria-label`; ikon dekoratif punya `aria-hidden="true"`
- Modal: fokus trap, tutup dengan `Escape`, restore fokus ke trigger saat tutup
- Tab order mengikuti visual order
- Tidak ada `outline: none` tanpa pengganti focus indicator
- Contrast ratio min 4.5:1 untuk semua teks (teal-700 pada putih: 5.5:1, memenuhi WCAG AA)

---

## 9. Responsivitas (R-03)

| Breakpoint | Perilaku |
|---|---|
| `< 768px` (mobile) | Sidebar jadi drawer overlay. Tabel scroll horizontal dengan label kolom sticky. Form full-width satu kolom. |
| `768px - 1024px` (tablet) | Sidebar tetap tampil tapi bisa di-collapse jadi ikon only. |
| `> 1024px` (desktop) | Layout penuh seperti wireframe di atas. |

Tombol min 44px height di semua breakpoint.

---

## 10. Struktur Direktori Project React

```
src/
├── api/                    # axios instance + per-module API functions
│   ├── client.ts           # base URL, interceptors
│   ├── pasien.ts
│   ├── dokter.ts
│   └── ...
├── components/
│   ├── ui/                 # design system: Button, Input, Badge, Modal, Toast
│   ├── layout/             # Sidebar, TopBar, PageHeader
│   └── shared/             # DataTable, StatusBadge, ConfirmModal
├── pages/
│   ├── login/
│   ├── dashboard/
│   ├── pasien/
│   ├── dokter/
│   └── ...
├── hooks/                  # useAuth, usePagination, dll
├── context/
│   └── AuthContext.tsx
├── types/                  # TypeScript types per entitas
├── utils/                  # format rupiah, format tanggal, dll
└── routes/
    └── ProtectedRoute.tsx  # guard per jabatan
```

---

## 11. Konvensi Kode

- Semua komponen: functional component + TypeScript strict
- Naming: PascalCase untuk komponen, camelCase untuk fungsi/variabel, kebab-case untuk file
- Tailwind class: urutan `layout -> spacing -> color -> state` (konsisten, bukan acak)
- Tidak ada inline style kecuali nilai dinamis yang tidak bisa dilakukan Tailwind
- Semua fetch pakai TanStack Query. Tidak ada `useEffect` untuk fetching data.
- Zod schema didefinisikan di file terpisah dari komponen form

---

## 12. Fitur yang Belum Ada di Backend (Noted, Tidak Dibuat di Frontend)

| Fitur | Status Backend |
|---|---|
| Autentikasi login (token) | Belum ada endpoint `/api/login` |
| Logout + revoke token | Belum ada |
| `PendaftaranRawatInapController` | Controller kosong, belum diimplementasi |
| Search/filter query params di semua endpoint | Belum dikonfirmasi ada |

Frontend untuk fitur ini dibuat dengan **placeholder state** dan komentar `// TODO: waiting for API endpoint` — tidak dikerjakan seolah sudah ada (R-38).

---

## 13. Yang Tidak Akan Dibuat

- Halaman landing publik
- Registrasi mandiri (pegawai didaftarkan Admin)
- Laporan/export PDF atau Excel (tidak ada endpoint backend)
- Notifikasi real-time (tidak ada WebSocket)
- Dark mode (aplikasi internal, tidak ada kebutuhan brand untuk toggle tema; satu mode cukup)
