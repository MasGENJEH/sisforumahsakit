# Product Requirement Document (PRD)
## Refactoring Form Input Tambah Antrian Dokter (`antrian-dokter/tambah.tsx`)

**Dokumen Versi:** 1.0  
**Tanggal:** 24 November 2026  
**Target File:** `resources/js/pages/antrian-dokter/tambah.tsx`  
**Referensi Standar UI:** `resources/js/pages/rawat-inap/tambah.tsx`

---

## 1. Latar Belakang & Masalah

Pada modul Rawat Jalan (`antrian-dokter/tambah.tsx`), form input pendaftaran antrian pasien masih memiliki beberapa inkonsistensi UX dan UI dibandingkan standar yang telah diterapkan di modul Rawat Inap (`rawat-inap/tambah.tsx`):

1. **Nomor Antrian Masih Bersifat Input Bebas (`editable`):**
   - Di `antrian-dokter/tambah.tsx`, field `no_antrian` saat ini berupa `<Input>` biasa yang dapat diedit oleh petugas secara manual, meskipun sudah di-generate prefix random pada saat inisialisasi (`Axxx`).
   - Sesuai flow antrian rumah sakit, nomor antrian harus bersifat otomatis (auto-generated / lock) sehingga input harus dibuat **`disabled`** (read-only) untuk mencegah duplikasi nomor antrian atau human error.
2. **Pencarian Pasien Masih Menggunakan Custom Dropdown Lokal:**
   - Halaman `antrian-dokter/tambah.tsx` saat ini memakai state custom (`pasienSearch`, `searchingPasien`, dropdown list manual absolut) yang rentan overlapping dan kurang konsisten.
   - Halaman `rawat-inap/tambah.tsx` telah menggunakan komponen standar reusable **`SearchableSelect`** (`@/components/shared/SearchableSelect`) dengan integrasi endpoint pencarian otomatis (`fetchUrl="/api/pasien"`), loading spinner, dan handling reset yang rapi.
3. **Pencarian Dokter Masih Menggunakan Native HTML `<select>`:**
   - Di `antrian-dokter/tambah.tsx`, pemilihan dokter menggunakan tag native `<select>`. Jika jumlah dokter banyak, petugas kesulitan mencari dokter spesifik.
   - Di `rawat-inap/tambah.tsx`, pemilihan dokter DPJP sudah menggunakan `SearchableSelect` yang mendukung pencarian real-time berdasarkan nama maupun spesialisasi.
4. **Konsistensi Labeling & Form Layout:**
   - Standarisasi label form (`text-foreground mb-1 font-medium`), pesan validasi error per field, dan styling visual input state ketika disabled.

---

## 2. Tujuan & Sasaran

1. **Disabled Nomor Antrian:**
   - Field `no_antrian` wajib memiliki attribute `disabled`, cursor `not-allowed`, latar belakang redup (`bg-muted/50` atau default disabled shadcn), dengan helper text informatif bahwa nomor dibuat otomatis oleh sistem.
2. **Adopsi Komponen `SearchableSelect`:**
   - Mengganti pencarian pasien kustom menjadi `SearchableSelect` (`fetchUrl="/api/pasien"`).
   - Mengganti native `<select>` dokter tujuan menjadi `SearchableSelect` (`fetchUrl="/api/dokter"` dengan sublabel spesialisasi).
3. **Pola State Handler Terstandar:**
   - Menggunakan helper `setField` / `onChange` yang konsisten dengan auto-clearing error saat field diisi/diubah.
4. **Full Theme-Aware Compatibility:**
   - Semua elemen input, dropdown popover, dan disabled control harus mendukung 4 tema warna aplikasi (Light, Dark, Neon, dan Summer) tanpa kelas hardcoded warna slate/white.

---

## 3. Analisis Perbandingan (Before vs After)

| Bagian / Field | Implementasi Saat Ini (`antrian-dokter/tambah.tsx`) | Implementasi Target (Mengikuti `rawat-inap/tambah.tsx`) |
| :--- | :--- | :--- |
| **Nomor Antrian** | `<Input value={form.no_antrian} onChange={...} />` (Editable) | `<Input value={form.no_antrian} disabled className="bg-muted cursor-not-allowed opacity-80" />` + Helper text auto-generated |
| **Pilih Pasien** | Custom logic state (`pasienSearch`, `searchingPasien`, list div manual absolut, `selectedPasien`) | `<SearchableSelect value={form.pasien_id} onChange={...} fetchUrl="/api/pasien" formatOption={...} />` |
| **Dokter Tujuan** | Native HTML `<select className="w-full ...">` | `<SearchableSelect value={form.dokter_id} onChange={...} fetchUrl="/api/dokter" formatOption={...} />` |
| **Tanggal Kunjungan** | `<Input type="date" value={form.tanggal_kunjungan} />` | Tetap `<Input type="date" />` dengan styling wrapper label standar |
| **Keluhan Pasien** | `<textarea ... className="w-full ...">` | Tetap `<textarea />` dengan token semantic (`bg-card`, `border-border`, `focus:ring-primary/30`) |
| **Error Handling** | State error terpisah dengan clearing manual | Error otomatis dibersihkan saat nilai field diganti melalui `SearchableSelect` atau input handler |

---

## 4. Spesifikasi Teknis Perubahan

### 4.1. Blueprint Field Nomor Antrian (Disabled)
```tsx
{/* Nomor Antrian (Auto-Generated & Disabled) */}
<div>
  <label className="block text-sm font-medium text-foreground mb-1">
    Nomor Antrian <span className="text-red-500">*</span>
  </label>
  <Input
    value={form.no_antrian}
    disabled
    readOnly
    placeholder="Nomor antrian digenerate otomatis..."
    className="bg-muted text-muted-foreground cursor-not-allowed select-none font-mono font-semibold tracking-wide"
  />
  <p className="text-xs text-muted-foreground mt-1">
    Nomor antrian dibuat otomatis oleh sistem untuk kunjungan hari ini.
  </p>
  {errors.no_antrian && <p className="text-sm text-red-600 mt-1">{errors.no_antrian}</p>}
</div>
```

### 4.2. Blueprint Field Pasien (`SearchableSelect`)
```tsx
{/* Pasien (SearchableSelect) */}
<div>
  <label className="block text-sm font-medium text-foreground mb-1">
    Pasien <span className="text-red-500">*</span>
  </label>
  <SearchableSelect
    value={form.pasien_id}
    onChange={(val) => {
      setForm(f => ({ ...f, pasien_id: val }));
      setErrors(err => ({ ...err, pasien_id: '' }));
    }}
    placeholder="Pilih Pasien..."
    searchPlaceholder="Ketik nama, no RM, atau NIK pasien..."
    fetchUrl="/api/pasien"
    formatOption={(p: any) => ({
      value: p.id,
      label: p.nama,
      sublabel: p.no_rm ? `RM: ${p.no_rm}` : undefined,
    })}
    options={pasienList.map((p) => ({
      value: p.id,
      label: p.nama,
      sublabel: p.no_rm ? `RM: ${p.no_rm}` : undefined,
    }))}
    required
    error={errors.pasien_id}
  />
</div>
```

### 4.3. Blueprint Field Dokter Tujuan (`SearchableSelect`)
```tsx
{/* Dokter Tujuan (SearchableSelect) */}
<div>
  <label className="block text-sm font-medium text-foreground mb-1">
    Dokter Tujuan <span className="text-red-500">*</span>
  </label>
  <SearchableSelect
    value={form.dokter_id}
    onChange={(val) => {
      setForm(f => ({ ...f, dokter_id: val }));
      setErrors(err => ({ ...err, dokter_id: '' }));
    }}
    placeholder="Pilih Dokter Tujuan..."
    searchPlaceholder="Ketik nama dokter atau spesialisasi..."
    fetchUrl="/api/dokter"
    formatOption={(d: any) => ({
      value: d.id,
      label: d.nama,
      sublabel: d.spesialisasi?.nama_spesialisasi ?? undefined,
    })}
    options={dokterList.map((d) => ({
      value: d.id,
      label: d.nama,
      sublabel: d.spesialisasi?.nama_spesialisasi ?? undefined,
    }))}
    required
    error={errors.dokter_id}
  />
</div>
```

---

## 5. Rencana Pengujian (Test & Verification Plan)

1. **Render & Interaksi Disabled Field:**
   - Verifikasi bahwa input nomor antrian tidak bisa diklik atau diedit teksnya.
   - Verifikasi styling disabled tetap jelas dan kontras di semua 4 tema (Light, Dark, Neon, Summer).
2. **Pencarian Pasien & Dokter:**
   - Memastikan dropdown `SearchableSelect` memuat data awal dengan lancar.
   - Memastikan pencarian debounce (remote search atau filter lokal) bekerja akurat.
   - Memastikan pemilihan item mengupdate `form.pasien_id` dan `form.dokter_id` serta menghapus pesan error yang bersangkutan.
3. **Form Submission:**
   - Submit form antrian dengan validasi required field.
   - Memastikan payload dikirimkan dengan benar ke `POST /api/antrian-dokter`.
   - Memastikan redirect ke `/antrian-dokter` berhasil setelah simpan sukses.
4. **Build & Knowledge Graph:**
   - Menjalankan `npm run build` untuk memastikan tidak ada type error TypeScript.
   - Menjalankan `graphify update .` untuk memperbarui indeks graf pengetahuan.
