import { useState, useEffect } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChevronLeft } from 'lucide-react';
import type { BreadcrumbItem } from '@/types';

interface AntrianItem {
  id: number;
  no_antrian: string;
  dokter_id: number;
  pasien?: {
    nama: string;
    no_rm: string;
  };
}

interface RuangItem {
  id: number;
  nama_ruangan: string;
  kode_ruang: string;
  status: string;
}

interface DokterItem {
  id: number;
  nama: string;
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Tindakan Medis', href: '#' },
  { title: 'Pasien Tindakan', href: '/pasien-tindakan' },
  { title: 'Catat Tindakan', href: '/pasien-tindakan/tambah' },
];

export default function PasienTindakanTambah() {
  const now = new Date().toISOString().slice(0, 16);

  const [form, setForm] = useState({
    antrian_dokter_id: '',
    ruang_tindakan_id: '',
    dokter_id: '',
    catatan_tindakan: '',
    waktu_tindakan: now,
  });

  const [antrianList, setAntrianList] = useState<AntrianItem[]>([]);
  const [ruangList, setRuangList] = useState<RuangItem[]>([]);
  const [dokterList, setDokterList] = useState<DokterItem[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch('/api/antrian-dokter')
      .then((r) => r.json())
      .then((res) => setAntrianList(res.data ?? []))
      .catch(() => {});

    fetch('/api/ruang-tindakan')
      .then((r) => r.json())
      .then((res) => {
        const list: RuangItem[] = res.data ?? [];
        setRuangList(list.filter((r) => r.status === 'Tersedia'));
      })
      .catch(() => {});

    fetch('/api/dokter')
      .then((r) => r.json())
      .then((res) => setDokterList(res.data ?? []))
      .catch(() => {});
  }, []);

  const handleAntrianChange = (antrianId: string) => {
    const selected = antrianList.find((a) => String(a.id) === antrianId);
    setForm(f => ({
      ...f,
      antrian_dokter_id: antrianId,
      dokter_id: selected?.dokter_id ? String(selected.dokter_id) : f.dokter_id,
    }));
    setErrors(e => ({ ...e, antrian_dokter_id: '' }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    const csrfToken = (document.querySelector('meta[name=csrf-token]') as HTMLMetaElement)?.content ?? '';
    try {
      const payload = {
        ...form,
        antrian_dokter_id: Number(form.antrian_dokter_id),
        ruang_tindakan_id: Number(form.ruang_tindakan_id),
        dokter_id: Number(form.dokter_id),
      };

      const res = await fetch('/api/pasien-tindakan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': csrfToken,
          'Accept': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        router.visit('/pasien-tindakan');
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
      <Head title="Catat Tindakan Pasien" />
      <div className="p-6 max-w-xl">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/pasien-tindakan">
            <Button variant="ghost" size="sm" aria-label="Kembali ke log tindakan">
              <ChevronLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-xl font-semibold text-slate-900 dark:text-foreground">Catat Tindakan Medis</h1>
            <p className="text-sm text-slate-500 mt-0.5">Dokumentasi prosedur atau pembedahan pasien</p>
          </div>
        </div>

        {errors.general && (
          <div className="bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300 dark:border dark:border-red-800/50 text-sm rounded-md p-3 mb-4">{errors.general}</div>
        )}

        <form onSubmit={handleSubmit} className="bg-white dark:bg-card border border-slate-200 dark:border-border rounded-lg shadow-xs p-6 space-y-5">
          {/* Antrian Pasien */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Antrian Pasien Rawat Jalan <span className="text-red-500">*</span>
            </label>
            <select
              value={form.antrian_dokter_id}
              onChange={(e) => handleAntrianChange(e.target.value)}
              className="w-full border border-slate-200 dark:border-border dark:bg-card dark:text-foreground rounded-md px-3 py-2 text-sm text-slate-900 dark:text-foreground bg-white dark:bg-card dark:border-border focus:outline-none focus:ring-2 focus:ring-primary/30"
              required
            >
              <option value="">Pilih Antrian Pasien...</option>
              {antrianList.map((a) => (
                <option key={a.id} value={a.id}>
                  [{a.no_antrian}] {a.pasien?.nama ?? `Pasien #${a.id}`} ({a.pasien?.no_rm ?? '-'})
                </option>
              ))}
            </select>
            {errors.antrian_dokter_id && <p className="text-sm text-red-600 mt-1">{errors.antrian_dokter_id}</p>}
          </div>

          {/* Ruang Tindakan */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Ruang Tindakan (Tersedia) <span className="text-red-500">*</span>
            </label>
            <select
              value={form.ruang_tindakan_id}
              onChange={(e) => setForm(f => ({ ...f, ruang_tindakan_id: e.target.value }))}
              className="w-full border border-slate-200 dark:border-border dark:bg-card dark:text-foreground rounded-md px-3 py-2 text-sm text-slate-900 dark:text-foreground bg-white dark:bg-card dark:border-border focus:outline-none focus:ring-2 focus:ring-primary/30"
              required
            >
              <option value="">Pilih Ruang Tindakan...</option>
              {ruangList.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.nama_ruangan} ({r.kode_ruang})
                </option>
              ))}
            </select>
            {errors.ruang_tindakan_id && <p className="text-sm text-red-600 mt-1">{errors.ruang_tindakan_id}</p>}
          </div>

          {/* Dokter Operator */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Dokter Penanggung Jawab / Operator <span className="text-red-500">*</span>
            </label>
            <select
              value={form.dokter_id}
              onChange={(e) => setForm(f => ({ ...f, dokter_id: e.target.value }))}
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
            {errors.dokter_id && <p className="text-sm text-red-600 mt-1">{errors.dokter_id}</p>}
          </div>

          {/* Waktu Tindakan */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Waktu Pelaksanaan Tindakan <span className="text-red-500">*</span>
            </label>
            <Input
              type="datetime-local"
              value={form.waktu_tindakan}
              onChange={(e) => setForm(f => ({ ...f, waktu_tindakan: e.target.value }))}
              required
            />
            {errors.waktu_tindakan && <p className="text-sm text-red-600 mt-1">{errors.waktu_tindakan}</p>}
          </div>

          {/* Catatan Tindakan */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Laporan / Catatan Prosedur Tindakan <span className="text-red-500">*</span>
            </label>
            <textarea
              value={form.catatan_tindakan}
              onChange={(e) => setForm(f => ({ ...f, catatan_tindakan: e.target.value }))}
              rows={4}
              placeholder="Deskripsikan tindakan yang dilakukan, kondisi pasien, anestesi, atau hasil tindakan..."
              className="w-full border border-slate-200 dark:border-border dark:bg-card dark:text-foreground rounded-md px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:placeholder:text-muted-foreground dark:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none"
              required
            />
            {errors.catatan_tindakan && <p className="text-sm text-red-600 mt-1">{errors.catatan_tindakan}</p>}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Link href="/pasien-tindakan">
              <Button type="button" variant="outline">Batal</Button>
            </Link>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Menyimpan...' : 'Simpan Log Tindakan'}
            </Button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
