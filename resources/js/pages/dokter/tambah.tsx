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

const HARI_LIST = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Master Data', href: '#' },
  { title: 'Dokter', href: '/dokter' },
  { title: 'Tambah Dokter', href: '/dokter/tambah' },
];

export default function DokterTambah() {
  const [spesialisasiList, setSpesialisasiList] = useState<Spesialisasi[]>([]);
  const [form, setForm] = useState({
    spesialisasi_id: '',
    sip: '',
    nama: '',
    no_hp: '',
  });
  const [jadwal, setJadwal] = useState<JadwalRow[]>([
    { hari: 'Senin', jam_mulai: '08:00', jam_selesai: '14:00' },
  ]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch('/api/spesialisasi')
      .then((r) => r.json())
      .then((res) => setSpesialisasiList(res.data ?? []))
      .catch(() => {});
  }, []);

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

      const res = await fetch('/api/dokter', {
        method: 'POST',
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

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Tambah Dokter" />
      <div className="p-6 max-w-2xl">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/dokter">
            <Button variant="ghost" size="sm" aria-label="Kembali ke data dokter">
              <ChevronLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-xl font-semibold text-slate-900 dark:text-foreground">Tambah Dokter</h1>
            <p className="text-sm text-slate-500 mt-0.5">Daftarkan data dokter dan jadwal pelayanan praktek</p>
          </div>
        </div>

        {errors.general && (
          <div className="bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300 dark:border dark:border-red-800/50 text-sm rounded-md p-3 mb-4">{errors.general}</div>
        )}

        <form onSubmit={handleSubmit} className="bg-white dark:bg-card border border-slate-200 dark:border-border rounded-lg shadow-xs p-6 space-y-5">
          {/* Spesialisasi */}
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

          {/* SIP */}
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

          {/* Nama */}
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

          {/* No. HP */}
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

          {/* Jadwal Praktik */}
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
              {submitting ? 'Menyimpan...' : 'Simpan Data Dokter'}
            </Button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
