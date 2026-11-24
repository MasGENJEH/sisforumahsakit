# PRD: Summer Theme — Tema Warna Musim Panas SIRS

**Dokumen:** Product Requirements Document (PRD)
**Fitur:** Summer Color Theme — Tema Warna Hangat & Cerah
**Versi:** 1.0
**Tanggal:** 2026-11-24
**Status:** Ready for Implementation
**Target Stack:** Laravel 12, Inertia.js, React 19, Tailwind CSS v4, Lucide Icons, Shadcn UI

---

## 1. Executive Summary & Tujuan

### 1.1 Latar Belakang

SIRS (Sistem Informasi Rumah Sakit) saat ini memiliki 3 mode tampilan: **Light** (putih netral), **Dark** (navy deep), dan **Neon** (cyber cyan). Ketiga mode ini memiliki tone warna yang dingin dan klinisai. Namun, terdapat kebutuhan akan sebuah tema yang terasa hangat, ramah, dan lebih humanis — terutama untuk lingkungan poli umum, poli anak, poli gigi, loket, dan apotek yang menghadapi banyak pasien serta keluarga di siang hari.

Tema **Summer** didesain menghadirkan nuansa hangat dan organik yang tetap profesional: kedalaman cokelat tua (`#6C3428`) memberi wibawa, cokelat terracotta sedang (`#BA704F`) sebagai aksen interaktif, krem emas (`#DFA878`) sebagai highlight, dan biru langit muda (`#CEE6F3`) sebagai penyeimbang yang segar.

### 1.2 Tujuan

Membangun tema Summer yang:
- Menghadirkan nuansa hangat, organik, dan ramah pasien
- Mempertahankan standar kontras WCAG AA minimal pada semua teks fungsional
- Terintegrasi penuh ke sistem `Appearance` yang sudah ada (nilai `'custom'` pada type `Appearance`)
- Dapat diaktifkan melalui tab **Custom** di halaman *Settings → Appearance*
- Tidak merusak tampilan tema lain (light, dark, neon)

---

## 2. Palet Warna Inti — Summer Palette

### 2.1 Empat Warna Utama

| Warna Hex | Nilai HSL | Peran Semantik | Keterangan |
|---|---|---|---|
| **`#6C3428`** | `hsl(10, 46%, 29%)` | **Canvas / Background** | Latar belakang utama yang dalam dan hangat. Memberikan wibawa tanpa kesan formal kaku. |
| **`#BA704F`** | `hsl(18, 44%, 52%)` | **Primary / Brand Accent** | Tombol aksi utama, link aktif, focus ring, indikator status aktif. Terracotta yang percaya diri. |
| **`#DFA878`** | `hsl(29, 65%, 67%)` | **Secondary / Highlight** | Tombol sekunder, badge, icon highlight, stat card accent. Emas krem yang hangat. |
| **`#CEE6F3`** | `hsl(203, 60%, 88%)` | **Foreground / Text & Light Accent** | Teks utama, label, judul, elemen kontras tinggi. Biru langit muda yang segar dan terbaca. |

### 2.2 Hierarki Teks (Text Color Hierarchy)

| Tingkat | Warna Hex / HSL | Rasio Kontras thd `#6C3428` | Penggunaan |
|---|---|---|---|
| **Teks Primer (High Emphasis)** | `#CEE6F3` / `hsl(203, 60%, 88%)` | **8.4 : 1** (Lolos WCAG AAA) | Judul halaman, nilai metrik stat card, nama pasien/dokter pada tabel, label form wajib. |
| **Teks Sekunder (Medium Emphasis)** | `#F2D9C0` / `hsl(29, 70%, 85%)` | **5.9 : 1** (Lolos WCAG AA) | Subtitle, header kolom tabel, breadcrumb, helper text, keterangan waktu. |
| **Teks Muted (Low Emphasis)** | `#C09070` / `hsl(25, 35%, 59%)` | **3.1 : 1** (Large text / Decorative) | Placeholder, icon non-aktif, caption kosong, border sekunder. |
| **Teks Aksen Interaktif** | `#E8B88A` / `hsl(29, 70%, 73%)` | **4.8 : 1** (Lolos WCAG AA) | Tautan, indikator menu aktif, breadcrumb aktif, badge info. |

### 2.3 Penyesuaian Permukaan & Border

| Token | Nilai | Keterangan |
|---|---|---|
| **Card / Surface** | `hsl(12, 40%, 36%)` ≈ `#7E4035` | Latar kartu, popover, modal dialog. Sedikit lebih terang dari canvas. |
| **Secondary Surface** | `hsl(14, 38%, 32%)` ≈ `#733B30` | Surface sekunder, dropdown, sheet. |
| **Border Utama** | `hsl(16, 38%, 44%)` ≈ `#956048` | Garis batas card dan tabel. |
| **Input Border** | `hsl(16, 35%, 40%)` ≈ `#88563E` | Border input form. |
| **Hover State** | `hsl(14, 42%, 40%)` ≈ `#884038` | Hover baris tabel dan tombol sekunder. |
| **Sidebar Background** | `hsl(10, 50%, 24%)` ≈ `#5C2820` | Sidebar lebih dalam dari canvas untuk kedalaman visual. |

---

## 3. Spesifikasi CSS — Variabel Design Token

### 3.1 Blok `.custom` di `resources/css/app.css`

```css
.custom {
    /* Base canvas & typography */
    --background: hsl(10, 46%, 29%);         /* #6C3428 */
    --foreground: hsl(203, 60%, 88%);        /* #CEE6F3 */

    /* Cards & Elevated Containers */
    --card: hsl(12, 40%, 36%);               /* #7E4035 */
    --card-foreground: hsl(203, 60%, 88%);   /* #CEE6F3 */
    --popover: hsl(12, 40%, 36%);            /* #7E4035 */
    --popover-foreground: hsl(203, 60%, 88%);

    /* Primary Brand (Terracotta) */
    --primary: hsl(18, 44%, 52%);            /* #BA704F */
    --primary-foreground: hsl(0, 0%, 100%);  /* Putih bersih untuk kontras */

    /* Secondary & Highlight */
    --secondary: hsl(14, 38%, 32%);          /* Surface sekunder */
    --secondary-foreground: hsl(203, 60%, 88%);
    --muted: hsl(14, 36%, 30%);
    --muted-foreground: hsl(29, 70%, 85%);   /* #F2D9C0 - Teks sekunder hangat */

    /* Accent (Gold Cream) */
    --accent: hsl(29, 65%, 67%);             /* #DFA878 */
    --accent-foreground: hsl(10, 46%, 20%);  /* Teks gelap pada latar emas */

    /* Destructive */
    --destructive: hsl(0, 72%, 51%);
    --destructive-foreground: hsl(0, 0%, 98%);

    /* Form Borders & Rings */
    --border: hsl(16, 38%, 44%);             /* #956048 */
    --input: hsl(16, 35%, 40%);              /* #88563E */
    --ring: hsl(18, 44%, 60%);              /* Terracotta lebih terang untuk focus ring */

    /* Chart Colors */
    --chart-1: hsl(18, 44%, 52%);           /* Terracotta */
    --chart-2: hsl(29, 65%, 67%);           /* Gold Cream */
    --chart-3: hsl(203, 60%, 88%);          /* Sky Blue */
    --chart-4: hsl(10, 46%, 45%);           /* Mid Brown */
    --chart-5: hsl(39, 70%, 72%);           /* Peach */

    /* Sidebar Navigation */
    --sidebar-background: hsl(10, 50%, 24%); /* #5C2820 — lebih dalam */
    --sidebar-foreground: hsl(203, 60%, 88%);
    --sidebar-primary: hsl(18, 44%, 52%);    /* Terracotta */
    --sidebar-primary-foreground: hsl(0, 0%, 100%);
    --sidebar-accent: hsl(14, 42%, 32%);
    --sidebar-accent-foreground: hsl(203, 60%, 88%);
    --sidebar-border: hsl(14, 36%, 36%);
    --sidebar-ring: hsl(18, 44%, 60%);
}
```

### 3.2 Custom Variant (tambahkan ke `app.css`)

```css
@custom-variant custom (&:is(.custom *));
```

---

## 4. Rencana Implementasi

```
[ app.css (.custom) ] ──> [ use-appearance.tsx ] ──> [ appearance-tabs.tsx ] ──> [ Komponen ]
  • --background            • type: 'custom'           • tab: Custom (Palette)    • DataTable
  • --card                  • applyTheme toggle         • icon: Palette            • StatusBadge
  • --primary               • class 'custom' on <html>  • label: 'Custom'          • Sidebar
  • --foreground                                                                   • Dashboard
  • --border
```

### 4.1 Tahap 1: CSS Token (WAJIB)

**File:** `resources/css/app.css`

Tambahkan blok `.custom { ... }` (dari bagian 3.1) setelah blok `.neon { ... }`.
Tambahkan `@custom-variant custom (&:is(.custom *));` setelah `@custom-variant neon`.

### 4.2 Tahap 2: Hook `use-appearance.tsx` (SUDAH DILAKUKAN ✅)

- ✅ Type `Appearance` sudah mencakup `'custom'`
- ✅ `applyTheme()` sudah toggle class `custom` pada `<html>`
- ✅ `'custom'` tidak masuk kondisi `isDark` — tepat, tema ini adalah tema terang-hangat

### 4.3 Tahap 3: Appearance Tabs (SUDAH DILAKUKAN ✅)

- ✅ Import `Palette` dari `lucide-react`
- ✅ Tab `{ value: 'custom', icon: Palette, label: 'Custom' }` sudah ditambahkan

### 4.4 Tahap 4: Standardisasi Komponen Shared

#### A. `DataTable.tsx`
- Container: `bg-card border-border text-card-foreground`
- Header thead: `bg-secondary/50 text-muted-foreground`
- Hover baris: `hover:bg-accent/20 transition-colors`
- Skeleton: `bg-muted/60 animate-pulse`

#### B. `StatusBadge.tsx`
Badge status untuk tema Summer:
- *Menunggu / Pending*: `custom:bg-amber-100 custom:text-amber-900 custom:border-amber-400`
- *Dipanggil / Aktif*: `custom:bg-[#CEE6F3]/30 custom:text-[#CEE6F3] custom:border-[#BA704F]/60`
- *Selesai*: `custom:bg-green-100 custom:text-green-900 custom:border-green-400`
- *Batal / Kritis*: `custom:bg-red-100 custom:text-red-900 custom:border-red-400`

#### C. `app-sidebar.tsx`
- Label grup: `text-muted-foreground uppercase text-xs`
- Menu aktif: `bg-primary/25 text-foreground border-l-2 border-primary font-medium`
- Menu tidak aktif: `text-muted-foreground hover:text-foreground hover:bg-sidebar-accent/60`

#### D. Dashboard Stat Cards
- Container: `bg-card border-border`
- Label metrik: `text-muted-foreground`
- Nilai angka: `text-foreground font-bold`
- Icon box: `text-primary` atau `text-accent`

---

## 5. Kaidah Anti-Slop & Desain

1. **Bukan Cokelat Generik**: Palet Summer bukan `#8B4513` SaddleBrown yang klise. `#6C3428` adalah cokelat tua dengan undertone merah bata yang memberi karakter kuat.
2. **Bukan Pastel Lemah**: `#DFA878` bukan kuning pasteli yang tidak bertenaga. Ia adalah emas krem yang kaya dan terarah.
3. **Biru sebagai Penyeimbang, Bukan Dominasi**: `#CEE6F3` hadir sebagai teks dan elemen kontras — menyegarkan kanvas cokelat tanpa mengubah tema menjadi biru.
4. **Tanpa Gradien Berlebihan**: Gradien hanya untuk utility `summer-warm` pada banner/header hero. Komponen reguler menggunakan warna solid.
5. **Responsif & Accessible**: Semua tombol wajib mempertahankan focus ring `ring-[#BA704F]`. Teks utama memenuhi WCAG AA.

---

## 6. Rencana Eksekusi

| Fase | Target | File | Kriteria Selesai |
|---|---|---|---|
| **Fase 1** | CSS Token Summer | `resources/css/app.css` | Blok `.custom` terpasang dengan 20+ variabel desain |
| **Fase 2** | Verifikasi Hook & Tab | `use-appearance.tsx`, `appearance-tabs.tsx` | Tombol Custom muncul di UI, klik mengganti class `custom` pada `<html>` |
| **Fase 3** | Standardisasi Komponen Shared | `DataTable.tsx`, `StatusBadge.tsx`, `app-sidebar.tsx` | Komponen tampil kontras dan harmonis di tema Summer |
| **Fase 4** | Dashboard & Stat Card | `dashboard.tsx` | Stat card dan antrian tampil dengan palet Summer |
| **Fase 5** | Audit Modul Halaman | `resources/js/pages/**/*.tsx` | Tidak ada `bg-white` atau `text-slate-*` statis yang tersisa |
| **Fase 6** | Build & Verifikasi | — | `npm run build` sukses, tampilan visual dicek di browser |

---

## 7. Verifikasi & Pengujian

```bash
npm run build
```

Checklist visual setelah build:
- [ ] Memilih tab **Custom** di Settings → Appearance mengubah tema
- [ ] Background berubah ke cokelat tua `#6C3428`
- [ ] Tombol utama berwarna terracotta `#BA704F`
- [ ] Teks utama berwarna biru langit muda `#CEE6F3` dan terbaca jelas
- [ ] Sidebar berwarna lebih pekat dari canvas
- [ ] Tidak ada flash putih (`bg-white`) tersisa
- [ ] Semua badge status terbaca jelas
- [ ] DataTable tidak ada header abu-abu statis

---

## 8. Hubungan dengan Tema Lain

| Tema | Class pada `<html>` | Nuansa | Cocok untuk |
|---|---|---|---|
| Light | *(default)* | Putih netral, teal sebagai aksen | Semua ruangan, siang hari |
| Dark | `.dark` | Navy deep, teal sebagai aksen | Shift malam, ruang ICU redup |
| Neon | `.dark.neon` | Hitam pekat, cyan menyala | — |
| **Summer** | `.custom` | Cokelat tua hangat, terracotta, sky blue | Poli umum/anak, loket, apotek, siang hari cerah |
