import { useState, useEffect } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChevronLeft, Info } from 'lucide-react';
import { SearchableSelect } from '@/components/shared/SearchableSelect';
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
  spesialisasi?: { nama_spesialisasi?: string };
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Rawat Inap', href: '#' },
  { title: 'Pendaftaran Rawat Inap', href: '/rawat-inap' },
  { title: 'Admisi Pasien', href: '/rawat-inap/tambah' },
];

export default function RawatInapTambah() {
  const now = new Date().toISOString().slice(0, 16);

  const [form, setForm] = useState({
    pasien_id: '',
    ruang_rawat_inap_id: '',
    dokter_pj_id: '',
    tgl_masuk: now,
    tgl_keluar: '',
    status: 'Dirawat',
  });

  const [pasienList, setPasienList] = useState<Pasien[]>([]);
  const [ruangList, setRuangList] = useState<RuangRawatInap[]>([]);
  const [dokterList, setDokterList] = useState<Dokter[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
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
        pasien_id: Number(form.pasien_id),
        ruang_rawat_inap_id: Number(form.ruang_rawat_inap_id),
        dokter_pj_id: Number(form.dokter_pj_id),
        tgl_masuk: form.tgl_masuk,
        tgl_keluar: form.tgl_keluar || null,
        status: form.status,
      };

      const res = await fetch('/api/pendaftaran-rawat-inap', {
        method: 'POST',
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
        setErrors(err.errors ?? {
          general: err.message ?? 'Gagal menyimpan data admisi',
        });
      }
    } catch {
      setErrors({ general: 'Gagal terhubung ke endpoint API backend.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Pendaftaran Pasien Rawat Inap Baru" />
      <div className="p-6 max-w-xl">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/rawat-inap">
            <Button variant="ghost" size="sm" aria-label="Kembali ke pendaftaran rawat inap">
              <ChevronLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-xl font-semibold text-foreground">Admisi Rawat Inap</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Penetapan kamar rawat inap dan dokter penanggung jawab</p>
          </div>
        </div>

        <div className="bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded-md p-3 mb-4 flex items-start gap-2">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
          <span>Form ini disiapkan untuk integrasi penuh saat controller backend pendaftaran rawat inap selesai.</span>
        </div>

        {errors.general && (
          <div className="bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300 dark:border dark:border-red-800/50 text-sm rounded-md p-3 mb-4">{errors.general}</div>
        )}

        <form onSubmit={handleSubmit} className="bg-card border border-border rounded-lg shadow-xs p-6 space-y-5">
          {/* Pasien */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Pasien <span className="text-red-500">*</span>
            </label>
            <SearchableSelect
              value={form.pasien_id}
              onChange={(val) => {
                setForm(f => ({ ...f, pasien_id: val }));
                setErrors(err => ({ ...err, pasien_id: '' }));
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

          {/* Ruang Rawat Inap */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Kamar Rawat Inap (Bed Kosong) <span className="text-red-500">*</span>
            </label>
            <select
              value={form.ruang_rawat_inap_id}
              onChange={setField('ruang_rawat_inap_id')}
              className="w-full border border-border dark:bg-card dark:text-foreground rounded-md px-3 py-2 text-sm text-foreground bg-card dark:border-border focus:outline-none focus:ring-2 focus:ring-primary/30"
              required
            >
              <option value="">Pilih Kamar...</option>
              {ruangList.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.nama_ruangan} - {r.kelas} (Sisa {r.kapasitas - r.terisi} bed)
                </option>
              ))}
            </select>
            {errors.ruang_rawat_inap_id && <p className="text-sm text-red-600 mt-1">{errors.ruang_rawat_inap_id}</p>}
          </div>

          {/* Dokter DPJP */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-1">
              Dokter Penanggung Jawab Pelayanan (DPJP) <span className="text-red-500">*</span>
            </label>
            <SearchableSelect
              value={form.dokter_pj_id}
              onChange={(val) => {
                setForm(f => ({ ...f, dokter_pj_id: val }));
                setErrors(err => ({ ...err, dokter_pj_id: '' }));
              }}
              placeholder="Pilih Dokter DPJP..."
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
              error={errors.dokter_pj_id}
            />
          </div>

          {/* Tanggal Masuk */}
          <div>
            <label className="block text-sm font-medium text-foreground/90 mb-1">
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

          {/* Tanggal Keluar */}
          <div>
            <label className="block text-sm font-medium text-foreground/90 mb-1">
              Rencana Tanggal Keluar (Opsional)
            </label>
            <Input
              type="datetime-local"
              value={form.tgl_keluar}
              onChange={setField('tgl_keluar')}
            />
            {errors.tgl_keluar && <p className="text-sm text-red-600 mt-1">{errors.tgl_keluar}</p>}
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-foreground/90 mb-1">
              Status Admisi <span className="text-red-500">*</span>
            </label>
            <select
              value={form.status}
              onChange={setField('status')}
              className="w-full border border-border dark:bg-card dark:text-foreground rounded-md px-3 py-2 text-sm text-foreground bg-card dark:border-border focus:outline-none focus:ring-2 focus:ring-primary/30"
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
              {submitting ? 'Menyimpan...' : 'Daftarkan Admisi'}
            </Button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
