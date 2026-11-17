import { useState, useEffect } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChevronLeft } from 'lucide-react';
import type { BreadcrumbItem } from '@/types';

interface Pegawai {
  id: number;
  nama: string;
  nip: string;
  jabatan: string;
}

interface RuangRawatInap {
  id: number;
  nama_ruangan: string;
  kode_ruang: string;
  kelas: string;
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Rawat Inap', href: '#' },
  { title: 'Jadwal Shift', href: '/pegawai-ruangan' },
  { title: 'Plot Shift', href: '/pegawai-ruangan/tambah' },
];

export default function PegawaiRuanganTambah() {
  const today = new Date().toISOString().split('T')[0];

  const [form, setForm] = useState({
    pegawai_id: '',
    ruang_rawat_inap_id: '',
    shift: 'Pagi',
    tanggal_tugas: today,
  });

  const [perawatList, setPerawatList] = useState<Pegawai[]>([]);
  const [ruangList, setRuangList] = useState<RuangRawatInap[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch('/api/pegawai')
      .then((r) => r.json())
      .then((res) => {
        const list: Pegawai[] = res.data ?? [];
        setPerawatList(list.filter((p) => p.jabatan === 'Perawat' || p.jabatan === 'Admin'));
      })
      .catch(() => {});

    fetch('/api/ruang-rawat-inap')
      .then((r) => r.json())
      .then((res) => setRuangList(res.data ?? []))
      .catch(() => {});
  }, []);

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
        pegawai_id: Number(form.pegawai_id),
        ruang_rawat_inap_id: Number(form.ruang_rawat_inap_id),
        shift: form.shift,
        tanggal_tugas: form.tanggal_tugas,
      };

      const res = await fetch('/api/pegawai-ruangan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': csrfToken,
          'Accept': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        router.visit('/pegawai-ruangan');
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
      <Head title="Plot Jadwal Shift Perawat" />
      <div className="p-6 max-w-xl">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/pegawai-ruangan">
            <Button variant="ghost" size="sm" aria-label="Kembali ke jadwal shift">
              <ChevronLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-xl font-semibold text-slate-900 dark:text-foreground">Plot Jadwal Shift Baru</h1>
            <p className="text-sm text-slate-500 mt-0.5">Tugaskan perawat pada ruangan dan shift kerja</p>
          </div>
        </div>

        {errors.general && (
          <div className="bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300 dark:border dark:border-red-800/50 text-sm rounded-md p-3 mb-4">{errors.general}</div>
        )}

        <form onSubmit={handleSubmit} className="bg-white dark:bg-card border border-slate-200 dark:border-border rounded-lg shadow-xs p-6 space-y-5">
          {/* Pegawai / Perawat */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Petugas Perawat <span className="text-red-500">*</span>
            </label>
            <select
              value={form.pegawai_id}
              onChange={setField('pegawai_id')}
              className="w-full border border-slate-200 dark:border-border dark:bg-card dark:text-foreground rounded-md px-3 py-2 text-sm text-slate-900 dark:text-foreground bg-white dark:bg-card dark:border-border focus:outline-none focus:ring-2 focus:ring-primary/30"
              required
            >
              <option value="">Pilih Perawat...</option>
              {perawatList.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nama} ({p.nip})
                </option>
              ))}
            </select>
            {errors.pegawai_id && <p className="text-sm text-red-600 mt-1">{errors.pegawai_id}</p>}
          </div>

          {/* Ruang Rawat Inap */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Ruang / Kamar Tugas <span className="text-red-500">*</span>
            </label>
            <select
              value={form.ruang_rawat_inap_id}
              onChange={setField('ruang_rawat_inap_id')}
              className="w-full border border-slate-200 dark:border-border dark:bg-card dark:text-foreground rounded-md px-3 py-2 text-sm text-slate-900 dark:text-foreground bg-white dark:bg-card dark:border-border focus:outline-none focus:ring-2 focus:ring-primary/30"
              required
            >
              <option value="">Pilih Ruang Kamar...</option>
              {ruangList.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.nama_ruangan} - {r.kelas} ({r.kode_ruang})
                </option>
              ))}
            </select>
            {errors.ruang_rawat_inap_id && <p className="text-sm text-red-600 mt-1">{errors.ruang_rawat_inap_id}</p>}
          </div>

          {/* Shift */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Shift Jaga <span className="text-red-500">*</span>
            </label>
            <select
              value={form.shift}
              onChange={setField('shift')}
              className="w-full border border-slate-200 dark:border-border dark:bg-card dark:text-foreground rounded-md px-3 py-2 text-sm text-slate-900 dark:text-foreground bg-white dark:bg-card dark:border-border focus:outline-none focus:ring-2 focus:ring-primary/30"
              required
            >
              <option value="Pagi">Pagi (07:00 - 14:00)</option>
              <option value="Siang">Siang (14:00 - 21:00)</option>
              <option value="Malam">Malam (21:00 - 07:00)</option>
            </select>
            {errors.shift && <p className="text-sm text-red-600 mt-1">{errors.shift}</p>}
          </div>

          {/* Tanggal Tugas */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Tanggal Penugasan <span className="text-red-500">*</span>
            </label>
            <Input
              type="date"
              value={form.tanggal_tugas}
              onChange={setField('tanggal_tugas')}
              required
            />
            {errors.tanggal_tugas && <p className="text-sm text-red-600 mt-1">{errors.tanggal_tugas}</p>}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Link href="/pegawai-ruangan">
              <Button type="button" variant="outline">Batal</Button>
            </Link>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Menyimpan...' : 'Simpan Penugasan'}
            </Button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
