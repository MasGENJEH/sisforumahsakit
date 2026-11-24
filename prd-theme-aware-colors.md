# PRD: Theme-Aware Text & Card Colors — Harmonisasi Warna Lintas Tema SIRS

**Dokumen:** Product Requirements Document (PRD)
**Fitur:** Theme-Aware Color System — Teks & Card Merespons Semua Tema
**Versi:** 1.0
**Tanggal:** 2026-11-24
**Status:** Ready for Implementation

---

## 1. Root Cause

Aplikasi SIRS memiliki 4 tema aktif (**Light, Dark, Neon, Summer**), namun lebih dari **800+ kelas warna hardcoded** masih tersebar di seluruh komponen dan halaman. Kelas-kelas ini tidak mematuhi design token CSS variabel di `app.css`. Akibatnya, ketika pengguna mengganti tema, **card tetap putih dan teks tetap hitam/abu-abu**.

### Audit Per File (kelas bermasalah)

| File | Pelanggaran | Dampak |
|---|---|---|
| `pages/index.tsx` (gabungan semua) | **368** | Tinggi |
| `pages/tambah.tsx` (gabungan semua) | **119** | Tinggi |
| `pages/detail.tsx` (gabungan semua) | **114** | Tinggi |
| `pages/edit.tsx` (gabungan semua) | **108** | Tinggi |
| `display/poli.tsx` | **59** | Tinggi |
| `display/apotek.tsx` | **42** | Tinggi |
| `dashboard.tsx` | **51** | Tinggi |
| `SearchableSelect.tsx` | **13** | Medium |
| `DataTable.tsx` | **6** | Medium |
| Shared lainnya | **~5** | Rendah |

---

## 2. Peta Penggantian Kelas

### Container & Card

| Lama | Baru |
|---|---|
| `bg-white` | `bg-card` |
| `bg-slate-50` | `bg-secondary/50` |
| `bg-slate-100` | `bg-muted` |
| `border-slate-200` | `border-border` |
| `border-slate-100` | `border-border/60` |
| `divide-slate-100` | `divide-border/40` |
| `divide-slate-200` | `divide-border` |

### Text Colors

| Lama | Baru |
|---|---|
| `text-slate-900` | `text-foreground` |
| `text-slate-800` | `text-foreground` |
| `text-slate-700` | `text-foreground/80` |
| `text-slate-600` | `text-muted-foreground` |
| `text-slate-500` | `text-muted-foreground` |
| `text-slate-400` | `text-muted-foreground/70` |
| `text-gray-900` | `text-foreground` |
| `text-gray-500` | `text-muted-foreground` |
| `text-teal-700` | `text-primary` |
| `text-teal-800` | `text-primary/90` |

### Interactive States

| Lama | Baru |
|---|---|
| `hover:bg-slate-50` | `hover:bg-accent/40` |
| `hover:bg-slate-100` | `hover:bg-accent/60` |
| `hover:text-slate-900` | `hover:text-foreground` |

### Duplikat yang dapat dihapus

Kelas berikut tidak diperlukan lagi jika sudah pakai semantic utility:
- `dark:bg-card` (jika sudah ada `bg-card`)
- `dark:text-foreground` (jika sudah ada `text-foreground`)
- `dark:border-border` (jika sudah ada `border-border`)

---

## 3. Tambahan CSS Global di `app.css`

Tambahkan ke `@layer base` di `resources/css/app.css`:

```css
@layer base {
    thead {
        background-color: color-mix(in oklab, var(--secondary) 60%, transparent);
        color: var(--muted-foreground);
    }

    tbody tr:hover {
        background-color: color-mix(in oklab, var(--accent) 30%, transparent);
    }
}
```

---

## 4. Rencana Eksekusi

| Fase | Target | File |
|---|---|---|
| **Fase 1** | Komponen shared | `DataTable.tsx`, `SearchableSelect.tsx`, `app-header.tsx`, `app-sidebar.tsx`, `user-info.tsx`, `appearance-tabs.tsx` |
| **Fase 2** | Dashboard | `dashboard.tsx`, `dashboard-dokter/index.tsx` |
| **Fase 3** | Halaman daftar | 15× `index.tsx` |
| **Fase 4** | Form | 15× `tambah.tsx`, 10× `edit.tsx` |
| **Fase 5** | Detail & Display | 10× `detail.tsx`, `display/apotek.tsx`, `display/poli.tsx` |

---

## 5. Yang TIDAK Diubah

- Warna badge status (`bg-emerald-100`, `text-amber-700`, dll.) — intentional
- Warna ikon dekoratif yang bukan bagian hierarki teks
- Komponen display publik yang punya desain visual tersendiri

---

## 6. Checklist Verifikasi (per tema)

| Tema | Card | Teks Judul | Teks Muted | Border |
|---|---|---|---|---|
| **Light** | Putih | Hitam | Abu-abu | Abu-abu tipis |
| **Dark** | Navy `#404B69` | Ice blue `#DBEDF3` | `#98B4C4` | `#4F5C7F` |
| **Neon** | Hitam pekat | Cyan `hsl(188,100%,88%)` | Teal muted | Cyan `hsl(187,90%,38%)` |
| **Summer** | Cokelat `#7E4035` | Sky blue `#CEE6F3` | Krem `#F2D9C0` | Terracotta `#956048` |
