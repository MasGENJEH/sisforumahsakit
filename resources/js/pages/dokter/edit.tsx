import { useState, useEffect } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChevronLeft, Plus, Trash2 } from 'lucide-react';
import type { BreadcrumbItem } from '@/types';

interface Spesialisasi {
  id: number;
  nama_spesialisasi: string;
}

interface JadwalRow {
  hari: string;
  jam_mulai: string;
  jam_selesai: string;
}

interface Props {
  id?: number | string;
  dokter?: {
    id: number;
    spesialisasi_id: number;
    sip: string;
    nama: string;
    no_hp: string;
    jadwal_praktik?: JadwalRow[] | string;
  };
}

const HARI_LIST = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Master Data', href: '#' },
  { title: 'Dokter', href: '/dokter' },
  { title: 'Edit Dokter', href: '#' },
];

export default function DokterEdit({ id, dokter: initialData }: Props) {
  const targetId = id ?? initialData?.id;
  const [loading, setLoading] = useState(!initialData);
  const [spesialisasiList, setSpesialisasiList] = useState<Spesialisasi[]>([]);
  const [form, setForm] = useState({
    spesialisasi_id: initialData ? String(initialData.spesialisasi_id) : '',
    sip: initialData?.sip ?? '',
    nama: initialData?.nama ?? '',
    no_hp: initialData?.no_hp ?? '',
  });

  const parseJadwal = (raw?: JadwalRow[] | string): JadwalRow[] => {
    if (!raw) return [{ hari: 'Senin', jam_mulai: '08:00', jam_selesai: '14:00' }];
    if (typeof raw === 'string') {
      try {
        return JSON.parse(raw);
      } catch {
        return [{ hari: 'Senin', jam_mulai: '08:00', jam_selesai: '14:00' }];
      }
    }
    return Array.isArray(raw) ? raw : [{ hari: 'Senin', jam_mulai: '08:00', jam_selesai: '14:00' }];
  };

  const [jadwal, setJadwal] = useState<JadwalRow[]>(parseJadwal(initialData?.jadwal_praktik));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch('/api/spesialisasi')
      .then((r) => r.json())
      .then((res) => setSpesialisasiList(res.data ?? []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!initialData && targetId) {
      setLoading(true);
      fetch(`/api/dokter/${targetId}`)
        .then((r) => r.json())
        .then((res) => {
          const d = res.data ?? res;
          setForm({
            spesialisasi_id: String(d.spesialisasi_id ?? ''),
            sip: d.sip ?? '',
            nama: d.nama ?? '',
            no_hp: d.no_hp ?? '',
          });
          setJadwal(parseJadwal(d.jadwal_praktik));
        })
        .catch(() => setErrors({ general: 'Gagal memuat data dokter' }))
        .finally(() => setLoading(false));
    }
  }, [targetId, initialData]);

  const setField = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm(f => ({ ...f, [field]: e.target.value }));
    setErrors(err => ({ ...err, [field]: '' }));
  };

  const addJadwal = () => {
    setJadwal(j => [...j, { hari: 'Senin', jam_mulai: '08:00', jam_selesai: '14:00' }]);
  };

  const removeJadwal = (idx: number) => {
    setJadwal(j => j.filter((_, i) => i !== idx));
  };

  const updateJadwal = (idx: number, field: keyof JadwalRow, val: string) => {
    setJadwal(j => j.map((item, i) => (i === idx ? { ...item, [field]: val } : item)));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    const csrfToken = (document.querySelector('meta[name=csrf-token]') as HTMLMetaElement)?.content ?? '';
    try {
      const payload = {
        ...form,
        spesialisasi_id: Number(form.spesialisasi_id),
        jadwal_praktik: jadwal,
      };

      const res = await fetch(`/api/dokter/${targetId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': csrfToken,
          'Accept': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        router.visit('/dokter');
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
        <Head title="Edit Dokter" />
        <div className="p-6 max-w-2xl">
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
      <Head title={`Edit Dokter - ${form.nama || 'Memuat...'}`} />
      <div className="p-6 max-w-2xl">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/dokter">
            <Button variant="ghost" size="sm" aria-label="Kembali ke data dokter">
              <ChevronLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-xl font-semibold text-slate-900 dark:text-foreground">Edit Data Dokter</h1>
            <p className="text-sm text-slate-500 mt-0.5">{form.nama}</p>
          </div>
        </div>

        {errors.general && (
          <div className="bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300 dark:border dark:border-red-800/50 text-sm rounded-md p-3 mb-4">{errors.general}</div>
        )}

        <form onSubmit={handleSubmit} className="bg-white dark:bg-card border border-slate-200 dark:border-border rounded-lg shadow-xs p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Spesialisasi <span className="text-red-500">*</span>
            </label>
            <select
              value={form.spesialisasi_id}
              onChange={setField('spesialisasi_id')}
              className="w-full border border-slate-200 dark:border-border dark:bg-card dark:text-foreground rounded-md px-3 py-2 text-sm text-slate-900 dark:text-foreground bg-white dark:bg-card dark:border-border focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              required
            >
              <option value="">Pilih Spesialisasi...</option>
              {spesialisasiList.map((sp) => (
                <option key={sp.id} value={sp.id}>
                  {sp.nama_spesialisasi}
                </option>
              ))}
            </select>
            {errors.spesialisasi_id && <p className="text-sm text-red-600 mt-1">{errors.spesialisasi_id}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              SIP (Surat Izin Praktik) <span className="text-red-500">*</span>
            </label>
            <Input
              value={form.sip}
              onChange={setField('sip')}
              placeholder="Contoh: SIP.503/012/DS/2026"
              required
            />
            {errors.sip && <p className="text-sm text-red-600 mt-1">{errors.sip}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Nama Lengkap beserta Gelar <span className="text-red-500">*</span>
            </label>
            <Input
              value={form.nama}
              onChange={setField('nama')}
              placeholder="Contoh: dr. Budi Santoso, Sp.PD"
              required
            />
            {errors.nama && <p className="text-sm text-red-600 mt-1">{errors.nama}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Nomor Handphone / Kontak <span className="text-red-500">*</span>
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
            <div className="flex items-center justify-between mb-3">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-foreground">
                  Jadwal Praktik Pelayanan
                </label>
                <p className="text-xs text-slate-500 dark:text-muted-foreground">Tentukan hari dan jam operasional praktek dokter</p>
              </div>
              <Button type="button" variant="outline" size="sm" onClick={addJadwal}>
                <Plus className="w-3.5 h-3.5 mr-1" />
                Tambah Hari
              </Button>
            </div>

            <div className="space-y-3">
              {jadwal.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2 bg-slate-50 p-2.5 rounded-md border border-slate-200">
                  <select
                    value={item.hari}
                    onChange={(e) => updateJadwal(idx, 'hari', e.target.value)}
                    className="border border-slate-200 rounded px-2.5 py-1.5 text-sm bg-white text-slate-800 dark:text-foreground"
                  >
                    {HARI_LIST.map((h) => (
                      <option key={h} value={h}>{h}</option>
                    ))}
                  </select>
                  <div className="flex items-center gap-1.5 flex-1">
                    <span className="text-xs text-slate-500 dark:text-muted-foreground">Jam:</span>
                    <Input
                      type="time"
                      value={item.jam_mulai}
                      onChange={(e) => updateJadwal(idx, 'jam_mulai', e.target.value)}
                      className="w-28 h-8 text-xs"
                    />
                    <span className="text-slate-400 dark:text-muted-foreground text-xs">s/d</span>
                    <Input
                      type="time"
                      value={item.jam_selesai}
                      onChange={(e) => updateJadwal(idx, 'jam_selesai', e.target.value)}
                      className="w-28 h-8 text-xs"
                    />
                  </div>
                  {jadwal.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-red-500 hover:text-red-700 h-8 w-8 p-0"
                      onClick={() => removeJadwal(idx)}
                      aria-label="Hapus jadwal"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
            {errors.jadwal_praktik && <p className="text-sm text-red-600 mt-1">{errors.jadwal_praktik}</p>}
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Link href="/dokter">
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
