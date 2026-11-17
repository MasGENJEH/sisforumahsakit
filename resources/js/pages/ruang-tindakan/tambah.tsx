import { useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChevronLeft } from 'lucide-react';
import type { BreadcrumbItem } from '@/types';

const STATUS_OPTIONS = ['Tersedia', 'Digunakan', 'Pemeliharaan'] as const;

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Tindakan Medis', href: '#' },
  { title: 'Ruang Tindakan', href: '/ruang-tindakan' },
  { title: 'Tambah Ruang', href: '/ruang-tindakan/tambah' },
];

export default function RuangTindakanTambah() {
  const [form, setForm] = useState({
    kode_ruang: '',
    nama_ruangan: '',
    jenis_tindakan: '',
    status: 'Tersedia',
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
      const res = await fetch('/api/ruang-tindakan', {
        method: 'POST',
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

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Tambah Ruang Tindakan" />
      <div className="p-6 max-w-xl">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/ruang-tindakan">
            <Button variant="ghost" size="sm" aria-label="Kembali ke ruang tindakan">
              <ChevronLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-xl font-semibold text-slate-900 dark:text-foreground">Tambah Ruang Tindakan</h1>
            <p className="text-sm text-slate-500 mt-0.5">Daftarkan ruang operasi, tindakan, atau gawat darurat baru</p>
          </div>
        </div>

        {errors.general && (
          <div className="bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300 dark:border dark:border-red-800/50 text-sm rounded-md p-3 mb-4">{errors.general}</div>
        )}

        <form onSubmit={handleSubmit} className="bg-white dark:bg-card border border-slate-200 dark:border-border rounded-lg shadow-xs p-6 space-y-5">
          {/* Kode Ruang */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Kode Ruang <span className="text-red-500">*</span>
            </label>
            <Input
              value={form.kode_ruang}
              onChange={setField('kode_ruang')}
              placeholder="Contoh: RT-01, OK-02"
              maxLength={10}
              required
            />
            {errors.kode_ruang && <p className="text-sm text-red-600 mt-1">{errors.kode_ruang}</p>}
          </div>

          {/* Nama Ruangan */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Nama Ruangan <span className="text-red-500">*</span>
            </label>
            <Input
              value={form.nama_ruangan}
              onChange={setField('nama_ruangan')}
              placeholder="Contoh: Ruang Bedah Minor 1"
              maxLength={50}
              required
            />
            {errors.nama_ruangan && <p className="text-sm text-red-600 mt-1">{errors.nama_ruangan}</p>}
          </div>

          {/* Jenis Tindakan */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Jenis Tindakan yang Dapat Dilakukan <span className="text-red-500">*</span>
            </label>
            <Input
              value={form.jenis_tindakan}
              onChange={setField('jenis_tindakan')}
              placeholder="Contoh: Jahit Luka, Operasi Katarak, Biopsi"
              maxLength={100}
              required
            />
            {errors.jenis_tindakan && <p className="text-sm text-red-600 mt-1">{errors.jenis_tindakan}</p>}
          </div>

          {/* Status */}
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
              {submitting ? 'Menyimpan...' : 'Simpan Ruangan'}
            </Button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
