import { useState, useEffect } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head, router, usePage } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChevronLeft } from 'lucide-react';
import { SearchableSelect } from '@/components/shared/SearchableSelect';
import type { BreadcrumbItem, SharedData } from '@/types';

interface Pasien {
  id: number;
  nama: string;
  no_rm: string;
}

interface Dokter {
  id: number;
  nama: string;
  pegawai_id?: number | null;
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

  const { auth } = usePage<SharedData>().props;
  const currentUser = auth?.user;

  const [form, setForm] = useState({
    no_antrian: '',
    pasien_id: '',
    dokter_id: '',
    tanggal_kunjungan: today,
    keluhan: '',
  });

  const [pasienList, setPasienList] = useState<Pasien[]>([]);
  const [dokterList, setDokterList] = useState<Dokter[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    // Load data awal pasien
    fetch('/api/pasien')
      .then((r) => r.json())
      .then((res) => setPasienList(res.data ?? []))
      .catch(() => {});

    // Load dokter
    fetch('/api/dokter')
      .then((r) => r.json())
      .then((res) => setDokterList(res.data ?? []))
      .catch(() => {});

    // Generate kode antrian otomatis
    const randomCode = 'A' + String(Math.floor(Math.random() * 900) + 100);
    setForm((f) => ({ ...f, no_antrian: randomCode }));
  }, []);

  // Otomatis tetapkan dokter tujuan dengan dokter yang sedang login,
  // setelah daftar dokter termuat (mirip Apoteker PJ Info di antrian-apotek/detail.tsx).
  useEffect(() => {
    if (form.dokter_id) return; // jangan timpa jika sudah dipilih secara manual

    let dokterId: number | null = null;

    // Jika relasi dokter tersedia di data auth (users.dokter)
    if (currentUser && (currentUser as { dokter?: { id: number } }).dokter?.id) {
      dokterId = (currentUser as { dokter?: { id: number } }).dokter!.id;
    } else if (currentUser?.pegawai_id && dokterList.length > 0) {
      // Cocokkan pegawai_id user login dengan dokter.pegawai_id
      const matched = dokterList.find((d) => d.pegawai_id === currentUser.pegawai_id);
      if (matched) dokterId = matched.id;
    }

    if (dokterId) {
      setForm((f) => ({ ...f, dokter_id: String(dokterId) }));
      setErrors((err) => ({ ...err, dokter_id: '' }));
    }
  }, [currentUser, dokterList, form.dokter_id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.pasien_id) {
      setErrors((e) => ({ ...e, pasien_id: 'Pilih pasien terlebih dahulu' }));
      return;
    }
    if (!form.dokter_id) {
      setErrors((e) => ({ ...e, dokter_id: 'Pilih dokter tujuan terlebih dahulu' }));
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
        const err = await res.json().catch(() => ({}));
        setErrors(err.errors ?? { general: err.message ?? 'Terjadi kesalahan' });
      }
    } catch {
      setErrors({ general: 'Gagal terhubung ke server' });
    } finally {
      setSubmitting(false);
    }
  };

  const dokterTerpilih = dokterList.find((d) => d.id === Number(form.dokter_id ?? 0));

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
            <h1 className="text-xl font-semibold text-foreground">Daftar Antrian Baru</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Registrasi kunjungan pasien ke poliklinik</p>
          </div>
        </div>

        {errors.general && (
          <div className="bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300 dark:border dark:border-red-800/50 text-sm rounded-md p-3 mb-4">
            {errors.general}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-card border border-border rounded-lg shadow-xs p-6 space-y-5">
          {/* Nomor Antrian (Disabled & Auto-Generated) */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Nomor Antrian <span className="text-red-500">*</span>
            </label>
            <Input
              value={form.no_antrian}
              disabled
              readOnly
              placeholder="Nomor antrian digenerate otomatis..."
              className="bg-muted text-muted-foreground cursor-not-allowed select-none font-mono font-semibold tracking-wide"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Nomor antrian dibuat otomatis oleh sistem untuk kunjungan hari ini.
            </p>
            {errors.no_antrian && <p className="text-sm text-red-600 mt-1">{errors.no_antrian}</p>}
          </div>

          {/* Pasien (SearchableSelect) */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Pasien <span className="text-red-500">*</span>
            </label>
            <SearchableSelect
              value={form.pasien_id}
              onChange={(val) => {
                setForm((f) => ({ ...f, pasien_id: val }));
                setErrors((err) => ({ ...err, pasien_id: '' }));
              }}
              placeholder="Pilih Pasien..."
              searchPlaceholder="Ketik nama, no RM, atau NIK pasien..."
              fetchUrl="/api/pasien"
              formatOption={(p: Record<string, unknown>) => ({
                value: p.id as string | number,
                label: (p.nama ?? '') as string,
                sublabel: p.no_rm ? `RM: ${p.no_rm}` : undefined,
              })}
              options={pasienList.map((p) => ({
                value: p.id,
                label: p.nama,
                sublabel: p.no_rm ? `RM: ${p.no_rm}` : undefined,
              }))}
              required
              error={errors.pasien_id}
            />
          </div>

          {/* Dokter Tujuan (otomatis dari dokter login) */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Dokter Tujuan <span className="text-red-500">*</span>
            </label>

            {form.dokter_id ? (
              <div className="w-full border border-border dark:bg-card dark:text-foreground rounded-md px-3 py-2 text-sm text-foreground bg-secondary/50 dark:bg-muted/50">
                <div className="flex items-center justify-between">
                  <span className="font-medium">
                    {dokterTerpilih?.nama ?? `Dokter #${form.dokter_id}`}
                  </span>
                  {currentUser && dokterTerpilih && (
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-teal-100 text-primary/90 dark:bg-[#00818A]/30 dark:text-[#DBEDF3]">
                      Anda (Sedang Login)
                    </span>
                  )}
                </div>
                {dokterTerpilih?.spesialisasi?.nama_spesialisasi && (
                  <span className="text-xs font-mono text-muted-foreground block mt-1">
                    Spesialisasi: {dokterTerpilih.spesialisasi.nama_spesialisasi}
                  </span>
                )}
                <p className="text-xs text-muted-foreground mt-1">
                  Dokter tujuan diisi otomatis dengan akun dokter yang sedang login.
                </p>
              </div>
            ) : (
              <>
                <SearchableSelect
                  value={form.dokter_id}
                  onChange={(val) => {
                    setForm((f) => ({ ...f, dokter_id: val }));
                    setErrors((err) => ({ ...err, dokter_id: '' }));
                  }}
                  placeholder="Pilih Dokter Tujuan..."
                  searchPlaceholder="Ketik nama dokter atau spesialisasi..."
                  fetchUrl="/api/dokter"
                  formatOption={(d: Record<string, unknown>) => ({
                    value: d.id as string | number,
                    label: (d.nama ?? '') as string,
                    sublabel: (d.spesialisasi as { nama_spesialisasi?: string } | undefined)?.nama_spesialisasi ?? undefined,
                  })}
                  options={dokterList.map((d) => ({
                    value: d.id,
                    label: d.nama,
                    sublabel: d.spesialisasi?.nama_spesialisasi ?? undefined,
                  }))}
                  required
                  error={errors.dokter_id}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Dokter tujuan belum dapat ditentukan otomatis dari akun login. Pilih dokter tujuan terlebih dahulu.
                </p>
              </>
            )}
            {errors.dokter_id && <p className="text-sm text-red-600 mt-1">{errors.dokter_id}</p>}
          </div>

          {/* Tanggal Kunjungan */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Tanggal Kunjungan <span className="text-red-500">*</span>
            </label>
            <Input
              type="date"
              value={form.tanggal_kunjungan}
              onChange={(e) => {
                setForm((f) => ({ ...f, tanggal_kunjungan: e.target.value }));
                setErrors((err) => ({ ...err, tanggal_kunjungan: '' }));
              }}
              required
            />
            {errors.tanggal_kunjungan && <p className="text-sm text-red-600 mt-1">{errors.tanggal_kunjungan}</p>}
          </div>

          {/* Keluhan Pasien */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Keluhan Pasien <span className="text-red-500">*</span>
            </label>
            <textarea
              value={form.keluhan}
              onChange={(e) => {
                setForm((f) => ({ ...f, keluhan: e.target.value }));
                setErrors((err) => ({ ...err, keluhan: '' }));
              }}
              placeholder="Deskripsi keluhan atau gejala yang dirasakan pasien..."
              rows={3}
              className="w-full border border-border rounded-md px-3 py-2 text-sm text-foreground bg-card placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none"
              required
            />
            {errors.keluhan && <p className="text-sm text-red-600 mt-1">{errors.keluhan}</p>}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Link href="/antrian-dokter">
              <Button type="button" variant="outline">
                Batal
              </Button>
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
