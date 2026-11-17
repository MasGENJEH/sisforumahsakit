import { useState, useEffect } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChevronLeft } from 'lucide-react';
import type { BreadcrumbItem } from '@/types';

const STATUS_OPTIONS = ['Tersedia', 'Digunakan', 'Pemeliharaan'] as const;

interface Props {
  id?: number | string;
  ruang?: {
    id: number;
    kode_ruang: string;
    nama_ruangan: string;
    jenis_tindakan: string;
    status: 'Tersedia' | 'Digunakan' | 'Pemeliharaan';
  };
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Tindakan Medis', href: '#' },
  { title: 'Ruang Tindakan', href: '/ruang-tindakan' },
  { title: 'Edit Ruang', href: '#' },
];

export default function RuangTindakanEdit({ id, ruang: initialData }: Props) {
  const targetId = id ?? initialData?.id;
  const [loading, setLoading] = useState(!initialData);
  const [form, setForm] = useState({
    kode_ruang: initialData?.kode_ruang ?? '',
    nama_ruangan: initialData?.nama_ruangan ?? '',
    jenis_tindakan: initialData?.jenis_tindakan ?? '',
    status: initialData?.status ?? 'Tersedia',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!initialData && targetId) {
      setLoading(true);
      fetch(`/api/ruang-tindakan/${targetId}`)
        .then((r) => r.json())
        .then((res) => {
          const item = res.data ?? res;
          setForm({
            kode_ruang: item.kode_ruang ?? '',
            nama_ruangan: item.nama_ruangan ?? '',
            jenis_tindakan: item.jenis_tindakan ?? '',
            status: item.status ?? 'Tersedia',
          });
        })
        .catch(() => setErrors({ general: 'Gagal memuat data ruang tindakan' }))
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
      const res = await fetch(`/api/ruang-tindakan/${targetId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': csrfToken,
          'Accept': 'application/json',
        },
        body: JSON.stringify(form),
      });

      if (res.ok) {
        router.visit('/ruang-tindakan');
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
        <Head title="Edit Ruang Tindakan" />
        <div className="p-6 max-w-xl">
          <div className="h-8 w-44 bg-slate-200 rounded animate-pulse mb-6" />
          <div className="bg-white dark:bg-card border border-slate-200 dark:border-border rounded-lg shadow-xs p-6 space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-10 bg-slate-100 dark:bg-muted/70 rounded animate-pulse" />
            ))}
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title={`Edit Ruang - ${form.nama_ruangan || 'Memuat...'}`} />
      <div className="p-6 max-w-xl">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/ruang-tindakan">
            <Button variant="ghost" size="sm" aria-label="Kembali ke ruang tindakan">
              <ChevronLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-xl font-semibold text-slate-900 dark:text-foreground">Edit Ruang Tindakan</h1>
            <p className="text-sm text-slate-500 mt-0.5">{form.nama_ruangan}</p>
          </div>
        </div>

        {errors.general && (
          <div className="bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300 dark:border dark:border-red-800/50 text-sm rounded-md p-3 mb-4">{errors.general}</div>
        )}

        <form onSubmit={handleSubmit} className="bg-white dark:bg-card border border-slate-200 dark:border-border rounded-lg shadow-xs p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Kode Ruang <span className="text-red-500">*</span>
            </label>
            <Input
              value={form.kode_ruang}
              onChange={setField('kode_ruang')}
              placeholder="Contoh: RT-01"
              maxLength={10}
              required
            />
            {errors.kode_ruang && <p className="text-sm text-red-600 mt-1">{errors.kode_ruang}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Nama Ruangan <span className="text-red-500">*</span>
            </label>
            <Input
              value={form.nama_ruangan}
              onChange={setField('nama_ruangan')}
              placeholder="Nama ruangan"
              maxLength={50}
              required
            />
            {errors.nama_ruangan && <p className="text-sm text-red-600 mt-1">{errors.nama_ruangan}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Jenis Tindakan <span className="text-red-500">*</span>
            </label>
            <Input
              value={form.jenis_tindakan}
              onChange={setField('jenis_tindakan')}
              placeholder="Jenis tindakan"
              maxLength={100}
              required
            />
            {errors.jenis_tindakan && <p className="text-sm text-red-600 mt-1">{errors.jenis_tindakan}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Status Ruangan <span className="text-red-500">*</span>
            </label>
            <select
              value={form.status}
              onChange={setField('status')}
              className="w-full border border-slate-200 dark:border-border dark:bg-card dark:text-foreground rounded-md px-3 py-2 text-sm text-slate-900 dark:text-foreground bg-white dark:bg-card dark:border-border focus:outline-none focus:ring-2 focus:ring-primary/30"
              required
            >
              {STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
            {errors.status && <p className="text-sm text-red-600 mt-1">{errors.status}</p>}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Link href="/ruang-tindakan">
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
