import { useState, useEffect } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChevronLeft } from 'lucide-react';
import { KATEGORI_OBAT } from './index';
import type { BreadcrumbItem } from '@/types';

interface Props {
  id?: number | string;
  obat?: {
    id: number;
    kode_obat: string;
    nama_obat: string;
    kategori: string;
    stok: number;
    harga: number | string;
  };
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Apotek & Farmasi', href: '#' },
  { title: 'Katalog Obat', href: '/obat' },
  { title: 'Edit Obat', href: '#' },
];

export default function ObatEdit({ id, obat: initialData }: Props) {
  const targetId = id ?? initialData?.id;
  const [loading, setLoading] = useState(!initialData);
  const [form, setForm] = useState({
    kode_obat: initialData?.kode_obat ?? '',
    nama_obat: initialData?.nama_obat ?? '',
    kategori: initialData?.kategori ?? 'tablet',
    stok: String(initialData?.stok ?? '0'),
    harga: String(initialData?.harga ?? '0'),
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!initialData && targetId) {
      setLoading(true);
      fetch(`/api/obat/${targetId}`)
        .then((r) => r.json())
        .then((res) => {
          const o = res.data ?? res;
          setForm({
            kode_obat: o.kode_obat ?? '',
            nama_obat: o.nama_obat ?? '',
            kategori: o.kategori ?? 'tablet',
            stok: String(o.stok ?? '0'),
            harga: String(o.harga ?? '0'),
          });
        })
        .catch(() => setErrors({ general: 'Gagal memuat data obat' }))
        .finally(() => setLoading(false));
    }
  }, [targetId, initialData]);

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

      const res = await fetch(`/api/obat/${targetId}`, {
        method: 'PUT',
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

  if (loading) {
    return (
      <AppLayout breadcrumbs={breadcrumbs}>
        <Head title="Edit Obat" />
        <div className="p-6 max-w-xl">
          <div className="h-8 w-40 bg-slate-200 rounded animate-pulse mb-6" />
          <div className="bg-white dark:bg-card border border-slate-200 dark:border-border rounded-lg shadow-xs p-6 space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-10 bg-slate-100 dark:bg-muted/70 rounded animate-pulse" />
            ))}
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title={`Edit Obat - ${form.nama_obat || 'Memuat...'}`} />
      <div className="p-6 max-w-xl">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/obat">
            <Button variant="ghost" size="sm" aria-label="Kembali ke katalog obat">
              <ChevronLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-xl font-semibold text-slate-900 dark:text-foreground">Edit Data Obat</h1>
            <p className="text-sm text-slate-500 mt-0.5">{form.nama_obat}</p>
          </div>
        </div>

        {errors.general && (
          <div className="bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300 dark:border dark:border-red-800/50 text-sm rounded-md p-3 mb-4">{errors.general}</div>
        )}

        <form onSubmit={handleSubmit} className="bg-white dark:bg-card border border-slate-200 dark:border-border rounded-lg shadow-xs p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Kode Obat <span className="text-red-500">*</span>
            </label>
            <Input
              value={form.kode_obat}
              onChange={setField('kode_obat')}
              placeholder="Contoh: OBT-001"
              maxLength={15}
              required
            />
            {errors.kode_obat && <p className="text-sm text-red-600 mt-1">{errors.kode_obat}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Nama Obat <span className="text-red-500">*</span>
            </label>
            <Input
              value={form.nama_obat}
              onChange={setField('nama_obat')}
              placeholder="Nama obat"
              maxLength={100}
              required
            />
            {errors.nama_obat && <p className="text-sm text-red-600 mt-1">{errors.nama_obat}</p>}
          </div>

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

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Jumlah Stok <span className="text-red-500">*</span>
            </label>
            <Input
              type="number"
              min={0}
              value={form.stok}
              onChange={setField('stok')}
              required
            />
            {errors.stok && <p className="text-sm text-red-600 mt-1">{errors.stok}</p>}
          </div>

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
              required
            />
            {errors.harga && <p className="text-sm text-red-600 mt-1">{errors.harga}</p>}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Link href="/obat">
              <Button type="button" variant="outline">Batal</Button>
            </Link>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Menyimpan...' : 'Simpan Perubahan'}
            </Button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
