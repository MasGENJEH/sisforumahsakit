import { useState, useEffect } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChevronLeft } from 'lucide-react';
import type { BreadcrumbItem } from '@/types';

interface Pasien {
  id: number;
  nama: string;
  no_rm: string;
}

interface RuangRawatInap {
  id: number;
  nama_ruangan: string;
  kode_ruang: string;
  kelas: string;
  kapasitas: number;
  terisi: number;
}

interface Dokter {
  id: number;
  nama: string;
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Rawat Inap', href: '#' },
  { title: 'Pendaftaran Rawat Inap', href: '/rawat-inap' },
  { title: 'Edit Admisi', href: '#' },
];

interface Props {
  id?: number | string;
}

export default function RawatInapEdit({ id }: Props) {
  const targetId = id ?? undefined;

  const [form, setForm] = useState({
    pasien_id: '',
    ruang_rawat_inap_id: '',
    dokter_pj_id: '',
    tgl_masuk: '',
    tgl_keluar: '',
    status: 'Dirawat',
  });

  const [pasienList, setPasienList] = useState<Pasien[]>([]);
  const [ruangList, setRuangList] = useState<RuangRawatInap[]>([]);
  const [dokterList, setDokterList] = useState<Dokter[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!targetId) return;

    fetch(`/api/pendaftaran-rawat-inap/${targetId}`)
      .then((r) => r.json())
      .then((res) => {
        const data = res.data ?? res;
        setForm({
          pasien_id: data.pasien_id ?? '',
          ruang_rawat_inap_id: data.ruang_rawat_inap_id ?? '',
          dokter_pj_id: data.dokter_pj_id ?? '',
          tgl_masuk: data.tgl_masuk ? new Date(data.tgl_masuk).toISOString().slice(0, 16) : '',
          tgl_keluar: data.tgl_keluar ? new Date(data.tgl_keluar).toISOString().slice(0, 16) : '',
          status: data.status ?? 'Dirawat',
        });
      })
      .catch(() => setErrors({ general: 'Gagal memuat data admisi' }))
      .finally(() => setLoading(false));

    fetch('/api/pasien')
      .then((r) => r.json())
      .then((res) => setPasienList(res.data ?? []))
      .catch(() => {});

    fetch('/api/ruang-rawat-inap')
      .then((r) => r.json())
      .then((res) => {
        const list: RuangRawatInap[] = res.data ?? [];
        setRuangList(list.filter((r) => Number(r.terisi) < Number(r.kapasitas)));
      })
      .catch(() => {});

    fetch('/api/dokter')
      .then((r) => r.json())
      .then((res) => setDokterList(res.data ?? []))
      .catch(() => {});
  }, [targetId]);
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
        pasien_id: Number(form.pasien_id),
        ruang_rawat_inap_id: Number(form.ruang_rawat_inap_id),
        dokter_pj_id: Number(form.dokter_pj_id),
        tgl_masuk: form.tgl_masuk,
        tgl_keluar: form.tgl_keluar || null,
        status: form.status,
      };

      const res = await fetch(`/api/pendaftaran-rawat-inap/${targetId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': csrfToken,
          'Accept': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        router.visit('/rawat-inap');
      } else {
        const err = await res.json().catch(() => ({}));
        setErrors(err.errors ?? { general: err.message ?? 'Gagal memperbarui data admisi' });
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
        <Head title="Edit Admisi Rawat Inap" />
        <div className="p-6 max-w-2xl">
          <div className="flex items-center gap-3 mb-6">
            <Link href="/rawat-inap">
              <Button variant="ghost" size="sm">
                <ChevronLeft className="w-4 h-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-semibold text-slate-900 dark:text-foreground">Edit Admisi</h1>
              <p className="text-sm text-slate-500 mt-0.5">Memuat data...</p>
            </div>
          </div>
        </div>
      </AppLayout>
    );
  }
  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Edit Admisi Rawat Inap" />
      <div className="p-6 max-w-2xl">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/rawat-inap">
            <Button variant="ghost" size="sm">
              <ChevronLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-xl font-semibold text-slate-900 dark:text-foreground">Edit Admisi Rawat Inap</h1>
            <p className="text-sm text-slate-500 mt-0.5">Perbarui data pendaftaran rawat inap pasien</p>
          </div>
        </div>

        {errors.general && (
          <div className="bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300 dark:border dark:border-red-800/50 text-sm rounded-md p-3 mb-4">{errors.general}</div>
        )}

        <form onSubmit={handleSubmit} className="bg-white dark:bg-card border border-slate-200 dark:border-border rounded-lg shadow-xs p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Pasien <span className="text-red-500">*</span>
            </label>
            <select
              value={form.pasien_id}
              onChange={setField('pasien_id')}
              className="w-full border border-slate-200 dark:border-border dark:bg-card dark:text-foreground rounded-md px-3 py-2 text-sm text-slate-900 dark:text-foreground bg-white dark:bg-card dark:border-border focus:outline-none focus:ring-2 focus:ring-primary/30"
              required
            >
              <option value="">Pilih Pasien...</option>
              {pasienList.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nama} ({p.no_rm})
                </option>
              ))}
            </select>
            {errors.pasien_id && <p className="text-sm text-red-600 mt-1">{errors.pasien_id}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Kamar Rawat Inap <span className="text-red-500">*</span>
            </label>
            <select
              value={form.ruang_rawat_inap_id}
              onChange={setField('ruang_rawat_inap_id')}
              className="w-full border border-slate-200 dark:border-border dark:bg-card dark:text-foreground rounded-md px-3 py-2 text-sm text-slate-900 dark:text-foreground bg-white dark:bg-card dark:border-border focus:outline-none focus:ring-2 focus:ring-primary/30"
              required
            >
              <option value="">Pilih Kamar...</option>
              {ruangList.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.nama_ruangan} ({r.kelas}) - {r.kode_ruang}
                </option>
              ))}
            </select>
            {errors.ruang_rawat_inap_id && <p className="text-sm text-red-600 mt-1">{errors.ruang_rawat_inap_id}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Dokter Penanggung Jawab Pelayanan (DPJP) <span className="text-red-500">*</span>
            </label>
            <select
              value={form.dokter_pj_id}
              onChange={setField('dokter_pj_id')}
              className="w-full border border-slate-200 dark:border-border dark:bg-card dark:text-foreground rounded-md px-3 py-2 text-sm text-slate-900 dark:text-foreground bg-white dark:bg-card dark:border-border focus:outline-none focus:ring-2 focus:ring-primary/30"
              required
            >
              <option value="">Pilih Dokter...</option>
              {dokterList.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.nama}
                </option>
              ))}
            </select>
            {errors.dokter_pj_id && <p className="text-sm text-red-600 mt-1">{errors.dokter_pj_id}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Tanggal Masuk Rawat Inap <span className="text-red-500">*</span>
            </label>
            <Input
              type="datetime-local"
              value={form.tgl_masuk}
              onChange={setField('tgl_masuk')}
              required
            />
            {errors.tgl_masuk && <p className="text-sm text-red-600 mt-1">{errors.tgl_masuk}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Rencana Tanggal Keluar (Opsional)
            </label>
            <Input
              type="datetime-local"
              value={form.tgl_keluar}
              onChange={setField('tgl_keluar')}
            />
            {errors.tgl_keluar && <p className="text-sm text-red-600 mt-1">{errors.tgl_keluar}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Status Admisi <span className="text-red-500">*</span>
            </label>
            <select
              value={form.status}
              onChange={setField('status')}
              className="w-full border border-slate-200 dark:border-border dark:bg-card dark:text-foreground rounded-md px-3 py-2 text-sm text-slate-900 dark:text-foreground bg-white dark:bg-card dark:border-border focus:outline-none focus:ring-2 focus:ring-primary/30"
              required
            >
              <option value="Dirawat">Dirawat</option>
              <option value="Selesai">Selesai</option>
              <option value="Pulang">Pulang</option>
              <option value="Rujuk">Rujuk</option>
            </select>
            {errors.status && <p className="text-sm text-red-600 mt-1">{errors.status}</p>}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Link href="/rawat-inap">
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