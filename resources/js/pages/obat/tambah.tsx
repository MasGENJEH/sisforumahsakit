import { useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChevronLeft } from 'lucide-react';
import { KATEGORI_OBAT } from './index';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Apotek & Farmasi', href: '#' },
  { title: 'Katalog Obat', href: '/obat' },
  { title: 'Tambah Obat', href: '/obat/tambah' },
];

export default function ObatTambah() {
  const [form, setForm] = useState({
    kode_obat: '',
    nama_obat: '',
    kategori: 'tablet',
    stok: '0',
    harga: '0',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const setField = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm(f => ({ ...f, [field]: e.target.value }));
    setErrors(err => ({ ...err, [field]: '' }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    const csrfToken = (document.querySelector('meta[name=csrf-token]') as HTMLMetaElement)?.content ?? '';
    try {
      const payload = {
        ...form,
        stok: parseInt(form.stok, 10) || 0,
        harga: parseFloat(form.harga) || 0,
      };

      const res = await fetch('/api/obat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': csrfToken,
          'Accept': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        router.visit('/obat');
      } else {
        const err = await res.json();
        setErrors(err.errors ?? { general: err.message ?? 'Terjadi kesalahan' });
      }
    } catch {
      setErrors({ general: 'Gagal terhubung ke server' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Tambah Obat Baru" />
      <div className="p-6 max-w-xl">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/obat">
            <Button variant="ghost" size="sm" aria-label="Kembali ke katalog obat">
              <ChevronLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-xl font-semibold text-slate-900 dark:text-foreground">Tambah Obat Baru</h1>
            <p className="text-sm text-slate-500 mt-0.5">Daftarkan produk obat dan tetapkan stok awal</p>
          </div>
        </div>

        {errors.general && (
          <div className="bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300 dark:border dark:border-red-800/50 text-sm rounded-md p-3 mb-4">{errors.general}</div>
        )}

        <form onSubmit={handleSubmit} className="bg-white dark:bg-card border border-slate-200 dark:border-border rounded-lg shadow-xs p-6 space-y-5">
          {/* Kode Obat */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Kode Obat <span className="text-red-500">*</span>
            </label>
            <Input
              value={form.kode_obat}
              onChange={setField('kode_obat')}
              placeholder="Contoh: OBT-001, PCT-500"
              maxLength={15}
              required
            />
            {errors.kode_obat && <p className="text-sm text-red-600 mt-1">{errors.kode_obat}</p>}
          </div>

          {/* Nama Obat */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Nama Obat <span className="text-red-500">*</span>
            </label>
            <Input
              value={form.nama_obat}
              onChange={setField('nama_obat')}
              placeholder="Contoh: Paracetamol 500mg, Amoxicillin Sirup"
              maxLength={100}
              required
            />
            {errors.nama_obat && <p className="text-sm text-red-600 mt-1">{errors.nama_obat}</p>}
          </div>

          {/* Kategori */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Bentuk Sediaan / Kategori <span className="text-red-500">*</span>
            </label>
            <select
              value={form.kategori}
              onChange={setField('kategori')}
              className="w-full border border-slate-200 dark:border-border dark:bg-card dark:text-foreground rounded-md px-3 py-2 text-sm text-slate-900 dark:text-foreground bg-white dark:bg-card dark:border-border focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary capitalize"
              required
            >
              {KATEGORI_OBAT.map((kat) => (
                <option key={kat} value={kat}>
                  {kat.charAt(0).toUpperCase() + kat.slice(1)}
                </option>
              ))}
            </select>
            {errors.kategori && <p className="text-sm text-red-600 mt-1">{errors.kategori}</p>}
          </div>

          {/* Stok Awal */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Jumlah Stok Awal <span className="text-red-500">*</span>
            </label>
            <Input
              type="number"
              min={0}
              value={form.stok}
              onChange={setField('stok')}
              placeholder="0"
              required
            />
            {errors.stok && <p className="text-sm text-red-600 mt-1">{errors.stok}</p>}
          </div>

          {/* Harga Satuan */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Harga Satuan (Rupiah) <span className="text-red-500">*</span>
            </label>
            <Input
              type="number"
              min={0}
              step="100"
              value={form.harga}
              onChange={setField('harga')}
              placeholder="Contoh: 15000"
              required
            />
            {errors.harga && <p className="text-sm text-red-600 mt-1">{errors.harga}</p>}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Link href="/obat">
              <Button type="button" variant="outline">Batal</Button>
            </Link>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Menyimpan...' : 'Simpan Obat'}
            </Button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
