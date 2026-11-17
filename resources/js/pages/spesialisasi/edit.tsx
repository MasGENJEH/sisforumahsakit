import { useState, useEffect } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChevronLeft } from 'lucide-react';
import type { BreadcrumbItem } from '@/types';

interface Props {
  id?: number | string;
  spesialisasi?: {
    id: number;
    kode_spesialisasi: string;
    nama_spesialisasi: string;
    gelar?: string | null;
  };
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Master Data', href: '#' },
  { title: 'Spesialisasi', href: '/spesialisasi' },
  { title: 'Edit Spesialisasi', href: '#' },
];

export default function SpesialisasiEdit({ id, spesialisasi: initialData }: Props) {
  const targetId = id ?? initialData?.id;
  const [loading, setLoading] = useState(!initialData);
  const [form, setForm] = useState({
    kode_spesialisasi: initialData?.kode_spesialisasi ?? '',
    nama_spesialisasi: initialData?.nama_spesialisasi ?? '',
    gelar: initialData?.gelar ?? '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!initialData && targetId) {
      setLoading(true);
      fetch(`/api/spesialisasi/${targetId}`)
        .then((r) => r.json())
        .then((res) => {
          const item = res.data ?? res;
          setForm({
            kode_spesialisasi: item.kode_spesialisasi ?? '',
            nama_spesialisasi: item.nama_spesialisasi ?? '',
            gelar: item.gelar ?? '',
          });
        })
        .catch(() => setErrors({ general: 'Gagal memuat data spesialisasi' }))
        .finally(() => setLoading(false));
    }
  }, [targetId, initialData]);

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
      const res = await fetch(`/api/spesialisasi/${targetId}`, {
        method: 'PUT',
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

  if (loading) {
    return (
      <AppLayout breadcrumbs={breadcrumbs}>
        <Head title="Edit Spesialisasi" />
        <div className="p-6 max-w-xl">
          <div className="h-8 w-40 bg-slate-200 rounded animate-pulse mb-6" />
          <div className="bg-white dark:bg-card border border-slate-200 dark:border-border rounded-lg shadow-xs p-6 space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-10 bg-slate-100 dark:bg-muted/70 rounded animate-pulse" />
            ))}
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title={`Edit Spesialisasi - ${form.nama_spesialisasi || 'Memuat...'}`} />
      <div className="p-6 max-w-xl">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/spesialisasi">
            <Button variant="ghost" size="sm" aria-label="Kembali ke daftar spesialisasi">
              <ChevronLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-xl font-semibold text-slate-900 dark:text-foreground">Edit Spesialisasi</h1>
            <p className="text-sm text-slate-500 mt-0.5">{form.nama_spesialisasi}</p>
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
              placeholder="Contoh: SP-PD"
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
              placeholder="Contoh: Penyakit Dalam"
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
              placeholder="Contoh: Sp.PD"
            />
            {errors.gelar && <p className="text-sm text-red-600 mt-1">{errors.gelar}</p>}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Link href="/spesialisasi">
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
