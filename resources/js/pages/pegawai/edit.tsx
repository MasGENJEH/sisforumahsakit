import { useState, useEffect } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChevronLeft } from 'lucide-react';
import type { BreadcrumbItem } from '@/types';

const JABATAN_OPTIONS = ['Admin', 'Resepsionis', 'Apoteker', 'Perawat'] as const;

interface Props {
  id?: number | string;
  pegawai?: {
    id: number;
    nip: string;
    nama: string;
    jabatan: 'Admin' | 'Resepsionis' | 'Apoteker' | 'Perawat';
    no_hp: string;
    email: string;
  };
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Master Data', href: '#' },
  { title: 'Pegawai', href: '/pegawai' },
  { title: 'Edit Pegawai', href: '#' },
];

export default function PegawaiEdit({ id, pegawai: initialData }: Props) {
  const targetId = id ?? initialData?.id;
  const [loading, setLoading] = useState(!initialData);
  const [form, setForm] = useState({
    nip: initialData?.nip ?? '',
    nama: initialData?.nama ?? '',
    jabatan: initialData?.jabatan ?? 'Resepsionis',
    no_hp: initialData?.no_hp ?? '',
    email: initialData?.email ?? '',
    password: '',
  });
  const [changePassword, setChangePassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!initialData && targetId) {
      setLoading(true);
      fetch(`/api/pegawai/${targetId}`)
        .then((r) => r.json())
        .then((res) => {
          const p = res.data ?? res;
          setForm({
            nip: p.nip ?? '',
            nama: p.nama ?? '',
            jabatan: p.jabatan ?? 'Resepsionis',
            no_hp: p.no_hp ?? '',
            email: p.email ?? '',
            password: '',
          });
        })
        .catch(() => setErrors({ general: 'Gagal memuat data pegawai' }))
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
      const payload: Record<string, any> = {
        nip: form.nip,
        nama: form.nama,
        jabatan: form.jabatan,
        no_hp: form.no_hp,
        email: form.email,
      };
      if (changePassword && form.password) {
        payload.password = form.password;
      }

      const res = await fetch(`/api/pegawai/${targetId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': csrfToken,
          'Accept': 'application/json',
        },
        body: JSON.stringify(payload),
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

  if (loading) {
    return (
      <AppLayout breadcrumbs={breadcrumbs}>
        <Head title="Edit Pegawai" />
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
      <Head title={`Edit Pegawai - ${form.nama || 'Memuat...'}`} />
      <div className="p-6 max-w-xl">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/pegawai">
            <Button variant="ghost" size="sm" aria-label="Kembali ke daftar pegawai">
              <ChevronLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-xl font-semibold text-slate-900 dark:text-foreground">Edit Data Pegawai</h1>
            <p className="text-sm text-slate-500 mt-0.5">{form.nama}</p>
          </div>
        </div>

        {errors.general && (
          <div className="bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300 dark:border dark:border-red-800/50 text-sm rounded-md p-3 mb-4">{errors.general}</div>
        )}

        <form onSubmit={handleSubmit} className="bg-white dark:bg-card border border-slate-200 dark:border-border rounded-lg shadow-xs p-6 space-y-5">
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

          <div className="pt-2 border-t border-slate-100">
            <label className="flex items-center gap-2 cursor-pointer mb-3">
              <input
                type="checkbox"
                checked={changePassword}
                onChange={(e) => setChangePassword(e.target.checked)}
                className="accent-primary rounded"
              />
              <span className="text-sm font-medium text-slate-700 dark:text-foreground">Ubah Kata Sandi</span>
            </label>

            {changePassword && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Kata Sandi Baru <span className="text-red-500">*</span>
                </label>
                <Input
                  type="password"
                  value={form.password}
                  onChange={setField('password')}
                  placeholder="Minimal 8 karakter baru"
                  minLength={8}
                  required={changePassword}
                />
                {errors.password && <p className="text-sm text-red-600 mt-1">{errors.password}</p>}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Link href="/pegawai">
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
