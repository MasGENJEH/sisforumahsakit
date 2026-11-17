import { useState, useEffect } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChevronLeft } from 'lucide-react';
import { KELAS_RAWAT_INAP } from './index';
import type { BreadcrumbItem } from '@/types';

interface Props {
  id?: number | string;
  ruang?: {
    id: number;
    kode_ruang: string;
    nama_ruangan: string;
    kelas: 'VVIP' | 'VIP' | 'Kelas 1' | 'Kelas 2' | 'Kelas 3';
    kapasitas: number;
    terisi: number;
    tarif_per_hari: number | string;
  };
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Rawat Inap', href: '#' },
  { title: 'Ruang Rawat Inap', href: '/ruang-rawat-inap' },
  { title: 'Edit Kamar', href: '#' },
];

export default function RuangRawatInapEdit({ id, ruang: initialData }: Props) {
  const targetId = id ?? initialData?.id;
  const [loading, setLoading] = useState(!initialData);
  const [form, setForm] = useState({
    kode_ruang: initialData?.kode_ruang ?? '',
    nama_ruangan: initialData?.nama_ruangan ?? '',
    kelas: initialData?.kelas ?? 'Kelas 1',
    kapasitas: String(initialData?.kapasitas ?? '1'),
    terisi: String(initialData?.terisi ?? '0'),
    tarif_per_hari: String(initialData?.tarif_per_hari ?? '0'),
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!initialData && targetId) {
      setLoading(true);
      fetch(`/api/ruang-rawat-inap/${targetId}`)
        .then((r) => r.json())
        .then((res) => {
          const item = res.data ?? res;
          setForm({
            kode_ruang: item.kode_ruang ?? '',
            nama_ruangan: item.nama_ruangan ?? '',
            kelas: item.kelas ?? 'Kelas 1',
            kapasitas: String(item.kapasitas ?? '1'),
            terisi: String(item.terisi ?? '0'),
            tarif_per_hari: String(item.tarif_per_hari ?? '0'),
          });
        })
        .catch(() => setErrors({ general: 'Gagal memuat data ruang rawat inap' }))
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
        kapasitas: parseInt(form.kapasitas, 10) || 1,
        terisi: parseInt(form.terisi, 10) || 0,
        tarif_per_hari: parseFloat(form.tarif_per_hari) || 0,
      };

      const res = await fetch(`/api/ruang-rawat-inap/${targetId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': csrfToken,
          'Accept': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        router.visit('/ruang-rawat-inap');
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
        <Head title="Edit Kamar Rawat Inap" />
        <div className="p-6 max-w-xl">
          <div className="h-8 w-44 bg-slate-200 rounded animate-pulse mb-6" />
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
      <Head title={`Edit Kamar - ${form.nama_ruangan || 'Memuat...'}`} />
      <div className="p-6 max-w-xl">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/ruang-rawat-inap">
            <Button variant="ghost" size="sm" aria-label="Kembali ke daftar kamar">
              <ChevronLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-xl font-semibold text-slate-900 dark:text-foreground">Edit Kamar Rawat Inap</h1>
            <p className="text-sm text-slate-500 mt-0.5">{form.nama_ruangan}</p>
          </div>
        </div>

        {errors.general && (
          <div className="bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300 dark:border dark:border-red-800/50 text-sm rounded-md p-3 mb-4">{errors.general}</div>
        )}

        <form onSubmit={handleSubmit} className="bg-white dark:bg-card border border-slate-200 dark:border-border rounded-lg shadow-xs p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Kode Kamar <span className="text-red-500">*</span>
            </label>
            <Input
              value={form.kode_ruang}
              onChange={setField('kode_ruang')}
              placeholder="Contoh: MELATI-01"
              maxLength={10}
              required
            />
            {errors.kode_ruang && <p className="text-sm text-red-600 mt-1">{errors.kode_ruang}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Nama Ruangan / Gedung <span className="text-red-500">*</span>
            </label>
            <Input
              value={form.nama_ruangan}
              onChange={setField('nama_ruangan')}
              placeholder="Nama kamar"
              maxLength={50}
              required
            />
            {errors.nama_ruangan && <p className="text-sm text-red-600 mt-1">{errors.nama_ruangan}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Kelas Perawatan <span className="text-red-500">*</span>
            </label>
            <select
              value={form.kelas}
              onChange={setField('kelas')}
              className="w-full border border-slate-200 dark:border-border dark:bg-card dark:text-foreground rounded-md px-3 py-2 text-sm text-slate-900 dark:text-foreground bg-white dark:bg-card dark:border-border focus:outline-none focus:ring-2 focus:ring-primary/30"
              required
            >
              {KELAS_RAWAT_INAP.map((kls) => (
                <option key={kls} value={kls}>{kls}</option>
              ))}
            </select>
            {errors.kelas && <p className="text-sm text-red-600 mt-1">{errors.kelas}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Kapasitas Bed <span className="text-red-500">*</span>
              </label>
              <Input
                type="number"
                min={1}
                value={form.kapasitas}
                onChange={setField('kapasitas')}
                required
              />
              {errors.kapasitas && <p className="text-sm text-red-600 mt-1">{errors.kapasitas}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Bed Terisi Saat Ini
              </label>
              <Input
                type="number"
                min={0}
                value={form.terisi}
                onChange={setField('terisi')}
                required
              />
              {errors.terisi && <p className="text-sm text-red-600 mt-1">{errors.terisi}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Tarif Menginap per Hari (Rupiah) <span className="text-red-500">*</span>
            </label>
            <Input
              type="number"
              min={0}
              step="1000"
              value={form.tarif_per_hari}
              onChange={setField('tarif_per_hari')}
              required
            />
            {errors.tarif_per_hari && <p className="text-sm text-red-600 mt-1">{errors.tarif_per_hari}</p>}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Link href="/ruang-rawat-inap">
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
