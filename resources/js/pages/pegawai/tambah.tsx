import { useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChevronLeft } from 'lucide-react';
import type { BreadcrumbItem } from '@/types';

const JABATAN_OPTIONS = ['Admin', 'Resepsionis', 'Apoteker', 'Perawat'] as const;

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Master Data', href: '#' },
  { title: 'Pegawai', href: '/pegawai' },
  { title: 'Tambah Pegawai', href: '/pegawai/tambah' },
];

export default function PegawaiTambah() {
  const [form, setForm] = useState({
    nip: '',
    nama: '',
    jabatan: 'Resepsionis',
    no_hp: '',
    email: '',
    password: '',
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
      const res = await fetch('/api/pegawai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': csrfToken,
          'Accept': 'application/json',
        },
        body: JSON.stringify(form),
      });

      if (res.ok) {
        router.visit('/pegawai');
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
      <Head title="Tambah Pegawai" />
      <div className="p-6 max-w-xl">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/pegawai">
            <Button variant="ghost" size="sm" aria-label="Kembali ke daftar pegawai">
              <ChevronLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-xl font-semibold text-slate-900 dark:text-foreground">Tambah Pegawai</h1>
            <p className="text-sm text-slate-500 mt-0.5">Daftarkan akun staf atau pegawai rumah sakit</p>
          </div>
        </div>

        {errors.general && (
          <div className="bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300 dark:border dark:border-red-800/50 text-sm rounded-md p-3 mb-4">{errors.general}</div>
        )}

        <form onSubmit={handleSubmit} className="bg-white dark:bg-card border border-slate-200 dark:border-border rounded-lg shadow-xs p-6 space-y-5">
          {/* NIP */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              NIP (Nomor Induk Pegawai) <span className="text-red-500">*</span>
            </label>
            <Input
              value={form.nip}
              onChange={setField('nip')}
              placeholder="Contoh: 198501152010011002"
              maxLength={20}
              required
            />
            {errors.nip && <p className="text-sm text-red-600 mt-1">{errors.nip}</p>}
          </div>

          {/* Nama */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Nama Lengkap <span className="text-red-500">*</span>
            </label>
            <Input
              value={form.nama}
              onChange={setField('nama')}
              placeholder="Nama staf/pegawai"
              maxLength={100}
              required
            />
            {errors.nama && <p className="text-sm text-red-600 mt-1">{errors.nama}</p>}
          </div>

          {/* Jabatan */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Jabatan / Peran <span className="text-red-500">*</span>
            </label>
            <select
              value={form.jabatan}
              onChange={setField('jabatan')}
              className="w-full border border-slate-200 dark:border-border dark:bg-card dark:text-foreground rounded-md px-3 py-2 text-sm text-slate-900 dark:text-foreground bg-white dark:bg-card dark:border-border focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              required
            >
              {JABATAN_OPTIONS.map((jab) => (
                <option key={jab} value={jab}>{jab}</option>
              ))}
            </select>
            {errors.jabatan && <p className="text-sm text-red-600 mt-1">{errors.jabatan}</p>}
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Email Pegawai <span className="text-red-500">*</span>
            </label>
            <Input
              type="email"
              value={form.email}
              onChange={setField('email')}
              placeholder="nama@rumahsakit.id"
              maxLength={100}
              required
            />
            {errors.email && <p className="text-sm text-red-600 mt-1">{errors.email}</p>}
          </div>

          {/* No. HP */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Nomor Handphone <span className="text-red-500">*</span>
            </label>
            <Input
              value={form.no_hp}
              onChange={setField('no_hp')}
              placeholder="Contoh: 08123456789"
              maxLength={15}
              required
            />
            {errors.no_hp && <p className="text-sm text-red-600 mt-1">{errors.no_hp}</p>}
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Kata Sandi Akun <span className="text-red-500">*</span>
            </label>
            <Input
              type="password"
              value={form.password}
              onChange={setField('password')}
              placeholder="Minimal 8 karakter"
              minLength={8}
              required
            />
            {errors.password && <p className="text-sm text-red-600 mt-1">{errors.password}</p>}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Link href="/pegawai">
              <Button type="button" variant="outline">Batal</Button>
            </Link>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Menyimpan...' : 'Simpan Pegawai'}
            </Button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
