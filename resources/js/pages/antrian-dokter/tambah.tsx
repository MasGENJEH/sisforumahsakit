import { useState, useEffect } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChevronLeft, Search } from 'lucide-react';
import type { BreadcrumbItem } from '@/types';

interface Pasien {
  id: number;
  nama: string;
  no_rm: string;
}

interface Dokter {
  id: number;
  nama: string;
  spesialisasi?: {
    nama_spesialisasi: string;
  };
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Rawat Jalan', href: '#' },
  { title: 'Antrian Dokter', href: '/antrian-dokter' },
  { title: 'Tambah Antrian', href: '/antrian-dokter/tambah' },
];

export default function AntrianDokterTambah() {
  const today = new Date().toISOString().split('T')[0];

  const [form, setForm] = useState({
    no_antrian: '',
    pasien_id: '',
    dokter_id: '',
    tanggal_kunjungan: today,
    keluhan: '',
  });

  const [pasienList, setPasienList] = useState<Pasien[]>([]);
  const [pasienSearch, setPasienSearch] = useState('');
  const [selectedPasien, setSelectedPasien] = useState<Pasien | null>(null);
  const [searchingPasien, setSearchingPasien] = useState(false);

  const [dokterList, setDokterList] = useState<Dokter[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    // Load dokter
    fetch('/api/dokter')
      .then((r) => r.json())
      .then((res) => setDokterList(res.data ?? []))
      .catch(() => {});

    // Generate prefix
    const randomCode = 'A' + String(Math.floor(Math.random() * 900) + 100);
    setForm(f => ({ ...f, no_antrian: randomCode }));
  }, []);

  useEffect(() => {
    if (pasienSearch.trim().length >= 2) {
      setSearchingPasien(true);
      const timer = setTimeout(() => {
        fetch(`/api/pasien?search=${encodeURIComponent(pasienSearch)}`)
          .then((r) => r.json())
          .then((res) => setPasienList(res.data ?? []))
          .catch(() => {})
          .finally(() => setSearchingPasien(false));
      }, 300);
      return () => clearTimeout(timer);
    } else {
      setPasienList([]);
    }
  }, [pasienSearch]);

  const selectPasien = (p: Pasien) => {
    setSelectedPasien(p);
    setForm(f => ({ ...f, pasien_id: String(p.id) }));
    setPasienSearch('');
    setPasienList([]);
    setErrors(e => ({ ...e, pasien_id: '' }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.pasien_id) {
      setErrors(e => ({ ...e, pasien_id: 'Pilih pasien terlebih dahulu' }));
      return;
    }
    setSubmitting(true);
    setErrors({});
    const csrfToken = (document.querySelector('meta[name=csrf-token]') as HTMLMetaElement)?.content ?? '';
    try {
      const payload = {
        ...form,
        pasien_id: Number(form.pasien_id),
        dokter_id: Number(form.dokter_id),
        status: 'Menunggu',
      };

      const res = await fetch('/api/antrian-dokter', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': csrfToken,
          'Accept': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        router.visit('/antrian-dokter');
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
      <Head title="Daftar Antrian Dokter Baru" />
      <div className="p-6 max-w-xl">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/antrian-dokter">
            <Button variant="ghost" size="sm" aria-label="Kembali ke antrian dokter">
              <ChevronLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-xl font-semibold text-slate-900 dark:text-foreground">Daftar Antrian Baru</h1>
            <p className="text-sm text-slate-500 mt-0.5">Registrasi kunjungan pasien ke poliklinik</p>
          </div>
        </div>

        {errors.general && (
          <div className="bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300 dark:border dark:border-red-800/50 text-sm rounded-md p-3 mb-4">{errors.general}</div>
        )}

        <form onSubmit={handleSubmit} className="bg-white dark:bg-card border border-slate-200 dark:border-border rounded-lg shadow-xs p-6 space-y-5">
          {/* No. Antrian */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Nomor Antrian <span className="text-red-500">*</span>
            </label>
            <Input
              value={form.no_antrian}
              onChange={(e) => setForm(f => ({ ...f, no_antrian: e.target.value }))}
              placeholder="Contoh: A001"
              maxLength={10}
              required
            />
            {errors.no_antrian && <p className="text-sm text-red-600 mt-1">{errors.no_antrian}</p>}
          </div>

          {/* Pasien Lookup */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Pilih Pasien <span className="text-red-500">*</span>
            </label>

            {selectedPasien ? (
              <div className="flex items-center justify-between p-3 border border-teal-200 bg-teal-50 rounded-md">
                <div>
                  <p className="font-semibold text-teal-900 text-sm">{selectedPasien.nama}</p>
                  <p className="text-xs text-teal-700 font-mono">No. RM: {selectedPasien.no_rm}</p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => { setSelectedPasien(null); setForm(f => ({ ...f, pasien_id: '' })); }}
                  className="text-xs h-7"
                >
                  Ganti Pasien
                </Button>
              </div>
            ) : (
              <div className="relative">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-muted-foreground" />
                  <Input
                    value={pasienSearch}
                    onChange={(e) => setPasienSearch(e.target.value)}
                    placeholder="Ketik nama atau No. RM pasien..."
                    className="pl-9"
                  />
                </div>
                {searchingPasien && (
                  <p className="text-xs text-slate-400 dark:text-muted-foreground mt-1">Mencari data pasien...</p>
                )}
                {pasienList.length > 0 && (
                  <div className="absolute z-10 w-full mt-1 bg-white border border-slate-200 rounded-md shadow-lg max-h-48 overflow-y-auto divide-y divide-slate-100">
                    {pasienList.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => selectPasien(p)}
                        className="w-full text-left px-3.5 py-2.5 hover:bg-slate-50 dark:hover:bg-accent/40 transition-colors flex items-center justify-between"
                      >
                        <span className="font-medium text-slate-900 dark:text-foreground text-sm">{p.nama}</span>
                        <span className="text-xs font-mono text-slate-500 dark:text-muted-foreground">{p.no_rm}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
            {errors.pasien_id && <p className="text-sm text-red-600 mt-1">{errors.pasien_id}</p>}
          </div>

          {/* Dokter */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Dokter Tujuan <span className="text-red-500">*</span>
            </label>
            <select
              value={form.dokter_id}
              onChange={(e) => setForm(f => ({ ...f, dokter_id: e.target.value }))}
              className="w-full border border-slate-200 dark:border-border dark:bg-card dark:text-foreground rounded-md px-3 py-2 text-sm text-slate-900 dark:text-foreground bg-white dark:bg-card dark:border-border focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              required
            >
              <option value="">Pilih Dokter...</option>
              {dokterList.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.nama} {d.spesialisasi?.nama_spesialisasi ? `(${d.spesialisasi.nama_spesialisasi})` : ''}
                </option>
              ))}
            </select>
            {errors.dokter_id && <p className="text-sm text-red-600 mt-1">{errors.dokter_id}</p>}
          </div>

          {/* Tanggal Kunjungan */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Tanggal Kunjungan <span className="text-red-500">*</span>
            </label>
            <Input
              type="date"
              value={form.tanggal_kunjungan}
              onChange={(e) => setForm(f => ({ ...f, tanggal_kunjungan: e.target.value }))}
              required
            />
            {errors.tanggal_kunjungan && <p className="text-sm text-red-600 mt-1">{errors.tanggal_kunjungan}</p>}
          </div>

          {/* Keluhan */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Keluhan Pasien <span className="text-red-500">*</span>
            </label>
            <textarea
              value={form.keluhan}
              onChange={(e) => setForm(f => ({ ...f, keluhan: e.target.value }))}
              placeholder="Deskripsi keluhan atau gejala yang dirasakan pasien..."
              rows={3}
              className="w-full border border-slate-200 dark:border-border dark:bg-card dark:text-foreground rounded-md px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 dark:placeholder:text-muted-foreground dark:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none"
              required
            />
            {errors.keluhan && <p className="text-sm text-red-600 mt-1">{errors.keluhan}</p>}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Link href="/antrian-dokter">
              <Button type="button" variant="outline">Batal</Button>
            </Link>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Mendaftarkan...' : 'Daftarkan Antrian'}
            </Button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
