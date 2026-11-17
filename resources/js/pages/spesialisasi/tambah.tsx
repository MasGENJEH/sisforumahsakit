import { useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChevronLeft } from 'lucide-react';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Master Data', href: '#' },
  { title: 'Spesialisasi', href: '/spesialisasi' },
  { title: 'Tambah Spesialisasi', href: '/spesialisasi/tambah' },
];

export default function SpesialisasiTambah() {
  const [form, setForm] = useState({
    kode_spesialisasi: '',
    nama_spesialisasi: '',
    gelar: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm(f => ({ ...f, [field]: e.target.value }));
    setErrors(err => ({ ...err, [field]: '' }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    const csrfToken = (document.querySelector('meta[name=csrf-token]') as HTMLMetaElement)?.content ?? '';
    try {
      const res = await fetch('/api/spesialisasi', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': csrfToken,
          'Accept': 'application/json',
        },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        router.visit('/spesialisasi');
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
      <Head title="Tambah Spesialisasi" />
      <div className="p-6 max-w-xl">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/spesialisasi">
            <Button variant="ghost" size="sm" aria-label="Kembali ke daftar spesialisasi">
              <ChevronLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-xl font-semibold text-slate-900 dark:text-foreground">Tambah Spesialisasi</h1>
            <p className="text-sm text-slate-500 mt-0.5">Daftarkan spesialisasi kedokteran baru</p>
          </div>
        </div>

        {errors.general && (
          <div className="bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300 dark:border dark:border-red-800/50 text-sm rounded-md p-3 mb-4">{errors.general}</div>
        )}

        <form onSubmit={handleSubmit} className="bg-white dark:bg-card border border-slate-200 dark:border-border rounded-lg shadow-xs p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Kode Spesialisasi <span className="text-red-500">*</span>
            </label>
            <Input
              value={form.kode_spesialisasi}
              onChange={set('kode_spesialisasi')}
              placeholder="Contoh: SP-PD, SP-A"
              required
            />
            {errors.kode_spesialisasi && <p className="text-sm text-red-600 mt-1">{errors.kode_spesialisasi}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Nama Spesialisasi <span className="text-red-500">*</span>
            </label>
            <Input
              value={form.nama_spesialisasi}
              onChange={set('nama_spesialisasi')}
              placeholder="Contoh: Penyakit Dalam, Anak, Jantung"
              required
            />
            {errors.nama_spesialisasi && <p className="text-sm text-red-600 mt-1">{errors.nama_spesialisasi}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Gelar (Opsional)
            </label>
            <Input
              value={form.gelar}
              onChange={set('gelar')}
              placeholder="Contoh: Sp.PD, Sp.A, Sp.JP"
            />
            {errors.gelar && <p className="text-sm text-red-600 mt-1">{errors.gelar}</p>}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Link href="/spesialisasi">
              <Button type="button" variant="outline">Batal</Button>
            </Link>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Menyimpan...' : 'Simpan Spesialisasi'}
            </Button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
