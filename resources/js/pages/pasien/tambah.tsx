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
  { title: 'Pasien', href: '/pasien' },
  { title: 'Tambah Pasien', href: '/pasien/tambah' },
];

interface FormData {
  no_rm: string;
  nik: string;
  nama: string;
  tanggal_lahir: string;
  jenis_kelamin: 'L' | 'P';
  alamat: string;
  no_hp: string;
}

interface FormErrors {
  no_rm?: string;
  nik?: string;
  nama?: string;
  tanggal_lahir?: string;
  jenis_kelamin?: string;
  alamat?: string;
  no_hp?: string;
  general?: string;
}

export default function PasienTambah() {
  const today = new Date().toISOString().split('T')[0];

  const [form, setForm] = useState<FormData>({
    no_rm: '',
    nik: '',
    nama: '',
    tanggal_lahir: '',
    jenis_kelamin: 'L',
    alamat: '',
    no_hp: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const set = (field: keyof FormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm(f => ({ ...f, [field]: e.target.value }));
    setErrors(err => ({ ...err, [field]: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    const csrfToken = (document.querySelector('meta[name=csrf-token]') as HTMLMetaElement)?.content ?? '';
    try {
      const res = await fetch('/api/pasien', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': csrfToken,
          'Accept': 'application/json',
        },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        router.visit('/pasien');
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
      <Head title="Tambah Pasien" />
      <div className="p-6 max-w-2xl">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/pasien">
            <Button variant="ghost" size="sm">
              <ChevronLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-xl font-semibold text-slate-900 dark:text-foreground">Tambah Pasien</h1>
            <p className="text-sm text-slate-500 mt-0.5">Daftarkan pasien baru</p>
          </div>
        </div>

        {errors.general && (
          <div className="bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300 dark:border dark:border-red-800/50 text-sm rounded-md p-3 mb-4">{errors.general}</div>
        )}

        <form onSubmit={handleSubmit} className="bg-white dark:bg-card border border-slate-200 dark:border-border rounded-lg shadow-xs p-6 space-y-5">
          {/* No. RM */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              No. Rekam Medis <span className="text-red-500">*</span>
            </label>
            <Input value={form.no_rm} onChange={set('no_rm')} placeholder="Contoh: RM-00001" required />
            {errors.no_rm && <p className="text-sm text-red-600 mt-1">{errors.no_rm}</p>}
          </div>

          {/* NIK */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              NIK <span className="text-red-500">*</span>
            </label>
            <Input
              value={form.nik}
              onChange={set('nik')}
              placeholder="16 digit NIK"
              maxLength={16}
              required
            />
            {errors.nik && <p className="text-sm text-red-600 mt-1">{errors.nik}</p>}
          </div>

          {/* Nama */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Nama Lengkap <span className="text-red-500">*</span>
            </label>
            <Input value={form.nama} onChange={set('nama')} placeholder="Nama lengkap pasien" required />
            {errors.nama && <p className="text-sm text-red-600 mt-1">{errors.nama}</p>}
          </div>

          {/* Tanggal Lahir */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Tanggal Lahir <span className="text-red-500">*</span>
            </label>
            <Input
              type="date"
              value={form.tanggal_lahir}
              onChange={set('tanggal_lahir')}
              max={today}
              required
            />
            {errors.tanggal_lahir && <p className="text-sm text-red-600 mt-1">{errors.tanggal_lahir}</p>}
          </div>

          {/* Jenis Kelamin */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Jenis Kelamin <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-6">
              {(['L', 'P'] as const).map(jk => (
                <label key={jk} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="jenis_kelamin"
                    value={jk}
                    checked={form.jenis_kelamin === jk}
                    onChange={() => setForm(f => ({ ...f, jenis_kelamin: jk }))}
                    className="accent-primary"
                  />
                  <span className="text-sm text-slate-700 dark:text-foreground">{jk === 'L' ? 'Laki-laki' : 'Perempuan'}</span>
                </label>
              ))}
            </div>
            {errors.jenis_kelamin && <p className="text-sm text-red-600 mt-1">{errors.jenis_kelamin}</p>}
          </div>

          {/* Alamat */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Alamat</label>
            <textarea
              value={form.alamat}
              onChange={set('alamat')}
              placeholder="Alamat lengkap pasien"
              rows={3}
              className="w-full border border-slate-200 dark:border-border dark:bg-card dark:text-foreground rounded-md px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:placeholder:text-muted-foreground dark:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none"
            />
            {errors.alamat && <p className="text-sm text-red-600 mt-1">{errors.alamat}</p>}
          </div>

          {/* No. HP */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">No. HP</label>
            <Input
              value={form.no_hp}
              onChange={set('no_hp')}
              placeholder="Contoh: 08123456789"
              maxLength={15}
            />
            {errors.no_hp && <p className="text-sm text-red-600 mt-1">{errors.no_hp}</p>}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Link href="/pasien">
              <Button type="button" variant="outline">Batal</Button>
            </Link>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Menyimpan...' : 'Simpan Pasien'}
            </Button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
