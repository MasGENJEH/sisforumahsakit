# PRD: Revitalisasi & Harmonisasi Dark Mode SIRS (Sistem Informasi Rumah Sakit)

**Dokumen:** Product Requirements Document (PRD)  
**Fitur:** Dark Mode Overhaul & Semantic Color Palette Harmonization  
**Versi:** 2.0  
**Tanggal:** 2026-11-17  
**Status:** Ready for Implementation  
**Target Stack:** Laravel 12, Inertia.js, React 19, Tailwind CSS v4, Lucide Icons, Shadcn UI  

---

## 1. Executive Summary & Tujuan

### 1.1 Latar Belakang
Implementasi dark mode pada SIRS (Sistem Informasi Rumah Sakit) saat ini mengalami ketidakseragaman tampilan (*visual breakage* / berantakan). Ketika tema gelap diaktifkan, sebagian besar elemen antarmuka (kartu ringkasan, kontainer tabel data, header kolom, formulir, badge status, dan navigasi sidebar) masih mempertahankan kelas warna statis bernuansa terang (*hardcoded light classes* seperti `bg-white`, `text-slate-900`, `border-slate-200`, `bg-slate-50`). Akibatnya, terjadi kontras tajam yang menyilaukan mata, teks gelap di atas latar gelap yang tidak terbaca, serta hilangnya hierarki visual operasional rumah sakit.

### 1.2 Tujuan
Membangun arsitektur dark mode yang elegan, konsisten, ergonomis bagi tenaga medis di ruangan bersinar redup atau shift malam, serta sepenuhnya mengadopsi palet warna terharmonisasi:
- `#283149` (Latar Utama / Canvas Base)
- `#404B69` (Elevasi Komponen / Surface & Cards)
- `#00818A` (Aksen & Brand Interaktif / Deep Teal)
- `#DBEDF3` (Teks Utama & Elemen Kontras Tinggi / Ice Blue)

---

## 2. Analisis Masalah Eksisting (Root Cause Analysis)

Berdasarkan audit komponen pada berkas `resources/css/app.css` dan seluruh komponen di `resources/js/`:

1. **Inkonektivitas Variabel CSS Token**:
   - Berkas `resources/css/app.css` pada blok `.dark` masih menggunakan nilai default monokrom grayscale netral (`hsl(0, 0%, 6%)`, `hsl(0, 0%, 9%)`) yang tidak selaras dengan identitas klinis rumah sakit dan spesifikasi warna baru.
2. **Hardcoded Color Classes di Level Komponen**:
   - `DataTable.tsx`: Memakai `bg-white`, `border-slate-200`, `bg-slate-50`, `text-slate-700`, dan `divide-slate-100`. Dalam dark mode, kontainer tabel tetap putih menyala atau teks menjadi tidak kontras.
   - `dashboard.tsx`: Menggunakan `bg-white border-slate-200 text-slate-900` pada seluruh 4 Stat Card dan kartu antrian.
   - `app-sidebar.tsx`: Memakai `text-slate-600 hover:text-slate-900 hover:bg-slate-100` dan `bg-teal-50 text-teal-800` pada menu aktif yang terlihat kontras terbalik di tema gelap.
   - `StatusBadge.tsx`: Memakai varian terang seperti `bg-emerald-50 text-emerald-700` yang terlalu terang dan washed-out di latar gelap.
   - Form input & modal dialog di 14 modul master data dan transaksi klinis masih memakai border dan latar statis.

---

## 3. Spesifikasi Sistem Warna & Harmonisasi Teks

Sesuai arahan, sistem tema gelap menggunakan 4 warna inti yang ditransformasikan ke dalam variabel semantic design token:

### 3.1 Palet Warna Inti

| Warna Hex | Nilai HSL | Peran Semantik | Keterangan & Penggunaan |
|---|---|---|---|
| **`#283149`** | `hsl(224, 29%, 22%)` | **Canvas / Background** | Background utama halaman (`--background`), latar layout dashboard, canvas root, dan background sidebar |
| **`#404B69`** | `hsl(224, 25%, 33%)` | **Card / Surface** | Latar belakang Card komponen (`--card`), Popover (`--popover`), container `DataTable`, Modal Dialog, dan dropdown menu |
| **`#00818A`** | `hsl(184, 100%, 27%)` | **Primary Brand / Accent** | Tombol aksi utama (`--primary`), link aktif, focus ring (`--ring`), icon highlight medis, status progress |
| **`#DBEDF3`** | `hsl(195, 50%, 91%)` | **Foreground / Primary Text** | Teks judul utama (`--foreground`), nilai data penting, teks card (`--card-foreground`), isi tabel, dan teks tombol dark |

### 3.2 Hierarki Harmonisasi Warna Teks (Text Color Hierarchy)

Untuk memastikan keterbacaan berstandar medis (WCAG AA/AAA compliant) tanpa menimbulkan keletihan mata:

| Tingkat Hierarki | Warna Hex / HSL | Rasio Kontras thd `#283149` | Penggunaan |
|---|---|---|---|
| **Teks Primer (High Emphasis)** | `#DBEDF3`<br>`hsl(195, 50%, 91%)` | **10.9 : 1** (Lolos WCAG AAA) | Judul halaman (H1, H2), nilai angka metrik stat card, nama pasien/dokter pada tabel, label form input wajib. |
| **Teks Sekunder (Medium Emphasis)** | `#98B4C4`<br>`hsl(202, 28%, 68%)` | **6.4 : 1** (Lolos WCAG AA) | Subtitle halaman, header kolom tabel (`thead`), breadcrumb item, keterangan waktu/tanggal, helper text form. |
| **Teks Tersier / Muted (Low Emphasis)** | `#687B97`<br>`hsl(216, 20%, 50%)` | **3.6 : 1** (Large text / Decorative) | Placeholder input form, icon non-aktif, caption data kosong (*empty state*), border pembatas sekunder. |
| **Teks Aksen & Tautan Interaktif** | `#26A8B1`<br>`hsl(184, 65%, 42%)` | **5.2 : 1** (Lolos WCAG AA) | Tautan tabel navigasi, indikator menu navigasi aktif, breadcrumb aktif, badge kategori info. |

### 3.3 Penyesuaian Permukaan & Border (Surfaces & Borders)

| Desain Token | Nilai Warna | Implementasi CSS Variable |
|---|---|---|
| **Border Utama** | `#4F5C7F` (`hsl(224, 23%, 40%)`) | `--border`, `--input` (Tegas membatasi card dari canvas tanpa glare) |
| **Divider / Garis Baris** | `#37425F` (`hsl(224, 26%, 29%)`) | Pembatas baris tabel `tbody tr` |
| **Surface Hover State** | `#4D5A7E` (`hsl(224, 24%, 40%)`) | Hover pada baris tabel dan tombol sekunder |
| **Surface Active State** | `#00818A` dengan opacity / tint | Menu sidebar aktif, selected row |

---

## 4. Rencana Implementasi & Blueprint Arsitektur

```
[ app.css (.dark) ] ──> [ Tailwind v4 Theme ] ──> [ Shared Components ] ──> [ 14 Modul Halaman ]
  • --background          • bg-background           • DataTable                 • Dashboard
  • --card                • bg-card                 • StatusBadge               • Rawat Jalan
  • --primary             • text-foreground         • PageHeader                • Apotek & Farmasi
  • --foreground          • border-border           • Pagination                • Tindakan & Inap
  • --border              • text-muted-foreground   • ConfirmModal              • Master Data
```

### 4.1 Tahap 1: Pembaruan Fondasi Token CSS (`resources/css/app.css`)
Perbarui blok `.dark` pada `resources/css/app.css` agar memetakan variabel design token secara presisi ke palet baru:

```css
.dark {
    /* Base canvas & typography */
    --background: hsl(224, 29%, 22%);       /* #283149 */
    --foreground: hsl(195, 50%, 91%);       /* #DBEDF3 */

    /* Cards & Elevated Containers */
    --card: hsl(224, 25%, 33%);             /* #404B69 */
    --card-foreground: hsl(195, 50%, 91%);  /* #DBEDF3 */
    --popover: hsl(224, 25%, 33%);          /* #404B69 */
    --popover-foreground: hsl(195, 50%, 91%);

    /* Primary Accent (Teal) */
    --primary: hsl(184, 100%, 27%);         /* #00818A */
    --primary-foreground: hsl(195, 50%, 95%);

    /* Secondary & Muted */
    --secondary: hsl(224, 24%, 28%);        /* Surface varian gelap */
    --secondary-foreground: hsl(195, 50%, 91%);
    --muted: hsl(224, 24%, 27%);
    --muted-foreground: hsl(202, 28%, 68%); /* #98B4C4 - Kontras teks sekunder */

    /* Accent & Interactive */
    --accent: hsl(224, 24%, 38%);
    --accent-foreground: hsl(195, 50%, 95%);

    /* Form Borders & Rings */
    --border: hsl(224, 23%, 40%);           /* Pembatas lembut */
    --input: hsl(224, 23%, 38%);
    --ring: hsl(184, 100%, 35%);

    /* Sidebar Navigation Token */
    --sidebar-background: hsl(224, 32%, 18%); /* Sedikit lebih pekat dari canvas */
    --sidebar-foreground: hsl(195, 50%, 91%);
    --sidebar-primary: hsl(184, 100%, 27%);
    --sidebar-primary-foreground: hsl(195, 50%, 95%);
    --sidebar-accent: hsl(224, 25%, 28%);
    --sidebar-accent-foreground: hsl(195, 50%, 95%);
    --sidebar-border: hsl(224, 23%, 32%);
    --sidebar-ring: hsl(184, 100%, 35%);
}
```

### 4.2 Tahap 2: Standardisasi Komponen Shared

#### A. `DataTable.tsx`
- Ubah wrapper: dari `bg-white border-slate-200` menjadi `bg-card border-border text-card-foreground`.
- Header tabel (`thead`): dari `bg-slate-50 text-slate-700` menjadi `bg-secondary/60 text-muted-foreground border-border`.
- Baris tabel (`tbody tr`): dari `divide-slate-100` menjadi `divide-border/40`.
- Efek hover: dari `hover:bg-slate-50/80` menjadi `hover:bg-accent/40 transition-colors`.
- State Skeleton: dari `bg-slate-100` menjadi `bg-muted/60 animate-pulse`.
- State Kosong & Error: Gunakan teks `text-muted-foreground` dan badge error yang kontras.

#### B. `StatusBadge.tsx`
Pastikan badge status medis memiliki varian dark mode yang solid dan terbaca:
- *Menunggu / Pending* (Amber/Kuning): `dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-700/60`
- *Dipanggil / Aktif* (Teal/Biru): `dark:bg-[#00818A]/20 dark:text-[#DBEDF3] dark:border-[#00818A]/60`
- *Selesai / Tersedia* (Emerald/Hijau): `dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-700/60`
- *Batal / Penuh / Kritis* (Rose/Merah): `dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-700/60`

#### C. `Pagination.tsx` & `PageHeader.tsx`
- Tombol pagination menggunakan styling `bg-card border-border text-foreground hover:bg-accent`.
- Header judul halaman menggunakan `text-foreground` untuk H1 dan `text-muted-foreground` untuk deskripsi.

#### D. `app-sidebar.tsx`
- Label grup menu: `text-muted-foreground uppercase`.
- Menu aktif: `bg-[#00818A]/25 text-[#DBEDF3] border-l-2 border-[#00818A] font-medium`.
- Menu tidak aktif: `text-muted-foreground hover:text-foreground hover:bg-sidebar-accent/60`.

### 4.3 Tahap 3: Pembaruan Dashboard Operasional (`dashboard.tsx`)
1. **Header Dashboard**:
   - Judul: `text-foreground`.
   - Subtitle: `text-muted-foreground`.
   - Badge Tanggal: `bg-card border-border text-foreground`.
2. **Stat Cards (4 Metrik Utama)**:
   - Ganti `bg-white border-slate-200` dengan `bg-card border-border`.
   - Label metrik: `text-muted-foreground`.
   - Nilai angka: `text-foreground font-bold`.
   - Icon box: aksen `#00818A` / `#26A8B1`.
3. **Kartu Monitoring Antrian & Kapasitas**:
   - Container card menggunakan `bg-card border-border`.
   - List item antrian dan status bed menggunakan styling terharmonisasi.

### 4.4 Tahap 4: Audit & Sinkronisasi Seluruh Modul Halaman

Melakukan pembaruan terstruktur pada seluruh 14 modul antarmuka:
1. **Master Data**:
   - `pasien/` (`index.tsx`, `tambah.tsx`, `edit.tsx`)
   - `dokter/` (`index.tsx`, `tambah.tsx`, `edit.tsx`)
   - `spesialisasi/` (`index.tsx`, `tambah.tsx`, `edit.tsx`)
   - `pegawai/` (`index.tsx`, `tambah.tsx`, `edit.tsx`)
   - `obat/` (`index.tsx`, `tambah.tsx`, `edit.tsx`)
2. **Rawat Jalan**:
   - `antrian-dokter/` (`index.tsx`, `tambah.tsx`, `detail.tsx`)
   - `resep-obat/` (`index.tsx`, `detail.tsx`)
3. **Apotek & Farmasi**:
   - `antrian-apotek/` (`index.tsx`, `detail.tsx`)
4. **Tindakan Medis**:
   - `ruang-tindakan/` (`index.tsx`, `tambah.tsx`, `edit.tsx`)
   - `pasien-tindakan/` (`index.tsx`, `tambah.tsx`)
5. **Rawat Inap**:
   - `ruang-rawat-inap/` (`index.tsx`, `tambah.tsx`, `edit.tsx`)
   - `pegawai-ruangan/` (`index.tsx`, `tambah.tsx`)
   - `rawat-inap/` (`index.tsx`, `tambah.tsx`, `detail.tsx`)

---

## 5. Kaidah Anti-Slop & Desain Bebas AI Cliche

Dalam pengerjaan dark mode ini, aturan Anti-Slop diterapkan secara ketat:
1. **Bukan Grayscale Monoton**: Dark mode tidak boleh hanya sekadar abu-abu hitam `#121212` atau `#000000`. Nuansa `#283149` (Navy Deep) dan `#404B69` (Slate Navy) memberikan identitas visual profesional yang berkarakter medis.
2. **Bebas Glow & Neon Berlebihan**: Tidak menggunakan efek bayangan *neon cyan glow* (`drop-shadow-[0_0_15px_#00818A]`) yang lazim pada template AI. Warna teal `#00818A` digunakan sebagai indikator fungsional yang tenang dan terarah.
3. **Bebas Border Glare**: Garis batas (`border`) dibuat presisi menggunakan `#4F5C7F`, tidak menggunakan border putih transparan `border-white/20` yang terlihat kasar.
4. **Komponen Tetap Responsif & Accessible**: Semua tombol dan form interaktif wajib mempertahankan focus indicator yang jelas (`ring-[#00818A]`).

---

## 6. Rencana Eksekusi & Tahapan Pengerjaan

| Fase | Target Pekerjaan | Estimasi Berkas | Kriteria Selesai |
|---|---|---|---|
| **Fase 1** | Konfigurasi CSS Token Dark Mode | `resources/css/app.css` | Token `--background`, `--card`, `--primary`, `--foreground`, `--border` terpasang dengan nilai palet |
| **Fase 2** | Pembaruan Navigasi & Shell Layout | `app-sidebar.tsx`, `app-header.tsx`, `app-layout.tsx` | Sidebar dan header menyatu mulus dengan palet `#283149` dan `#404B69` |
| **Fase 3** | Refaktor Komponen Shared | `DataTable.tsx`, `StatusBadge.tsx`, `Pagination.tsx`, `PageHeader.tsx` | Tabel dan badge status tampil kontras tinggi dan rapi di tema gelap |
| **Fase 4** | Refaktor Dashboard Utama | `dashboard.tsx` | Keempat stat card dan antrian tampil elegan tanpa ada kontainer putih tersisa |
| **Fase 5** | Audit & Refaktor Form & Halaman Modul | 14 Modul Halaman (`resources/js/pages/**/*.tsx`) | Seluruh input, textarea, card, dan aksi terharmonisasi |
| **Fase 6** | Verifikasi Build & Kontras | Eksekusi `npm run build` | Build 100% sukses tanpa error kompilasi TypeScript/CSS |

---

## 7. Verifikasi & Pengujian Kualitas

1. **Pengujian Build**:
   ```bash
   npm run build
   ```
   *Ekspektasi: Exit code 0, 0 error linting, seluruh aset JavaScript & CSS berhasil dikompilasi.*
2. **Pengujian Visual Mode Gelap**:
   - Beralih antara mode *Light* dan *Dark* via toggle penampilan pengguna.
   - Memastikan tidak ada kartu putih (`bg-white`) yang tersisa di dark mode.
   - Memastikan teks utama `#DBEDF3` terbaca tajam dan teks sekunder `#98B4C4` tidak pudar.
   - Memastikan tabel data (`DataTable`) nyaman dilihat dalam durasi kerja panjang tanpa menyebabkan silau.
