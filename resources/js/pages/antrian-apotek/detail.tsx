import { useState, useEffect, useCallback } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head, router, usePage } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, CheckCircle2, Clock, Check, AlertCircle } from 'lucide-react';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatDateTime } from '@/lib/utils';
import type { BreadcrumbItem, SharedData } from '@/types';

interface Pegawai {
  id: number;
  nama: string;
  jabatan: string;
}

interface ResepDetail {
  id: number;
  obat_id: number;
  jumlah: number;
  aturan_pakai: string;
  obat?: {
    nama_obat: string;
    kode_obat: string;
    kategori: string;
  };
}

interface PegawaiInfo {
  id: number;
  user_id?: number | null;
  nip: string;
  nama: string;
  jabatan: string;
  email?: string | null;
}

interface AntrianApotek {
  id: number;
  no_antrian_apotek: string;
  resep_id: number;
  pasien_id: number;
  pegawai_id?: number | null;
  pegawai?: PegawaiInfo | null;
  status: 'Menunggu Racik' | 'Diproses' | 'Siap Diambil' | 'Selesai';
  waktu_mulai?: string | null;
  waktu_selesai?: string | null;
  pasien?: {
    nama: string;
    no_rm: string;
    nik?: string;
  };
  resep?: {
    id: number;
    catatan_dokter?: string | null;
    antrian_dokter?: {
      dokter?: {
        nama: string;
      };
    };
  };
}

interface Props {
  id: number | string;
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Apotek & Farmasi', href: '#' },
  { title: 'Antrian Apotek', href: '/antrian-apotek' },
  { title: 'Proses Racik & Penyerahan', href: '#' },
];

export default function AntrianApotekDetail({ id }: Props) {
  const { auth } = usePage<SharedData>().props;
  const currentUser = auth?.user;

  const [loading, setLoading] = useState(true);
  const [antrian, setAntrian] = useState<AntrianApotek | null>(null);
  const [details, setDetails] = useState<ResepDetail[]>([]);

  const [status, setStatus] = useState<string>('Menunggu Racik');
  const [pegawai, setPegawai] = useState<PegawaiInfo | null>(null);
  const [waktuMulai, setWaktuMulai] = useState<string>('');
  const [waktuSelesai, setWaktuSelesai] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const csrfToken = () => (document.querySelector('meta[name=csrf-token]') as HTMLMetaElement)?.content ?? '';

  const loadData = useCallback(async () => {
    try {
      const res = await fetch(`/api/antrian-apotek/${id}`);
      const data = await res.json();
      const item: AntrianApotek = data.data ?? data;
      setAntrian(item);
      setStatus(item.status);
      setPegawai(item.pegawai ?? null);
      setWaktuMulai(item.waktu_mulai ?? '');
      setWaktuSelesai(item.waktu_selesai ?? '');

      if (item.resep_id) {
        const detRes = await fetch(`/api/resep-detail?resep_id=${item.resep_id}`);
        const detJson = await detRes.json();
        setDetails(detJson.data ?? detJson);
      }
    } catch {
      setNotification({ type: 'error', message: 'Gagal memuat antrian apotek' });
    }
  }, [id]);

  useEffect(() => {
    setLoading(true);
    loadData().finally(() => setLoading(false));
  }, [loadData]);

  const handleStatusChange = (newStatus: string) => {
    setStatus(newStatus);

    // Otomatis berganti ke apoteker yang sedang login saat tahapan pengerjaan diubah.
    // currentUser.id = users.id, sedangkan antrian butuh pegawai.id (currentUser.pegawai_id).
    if (currentUser) {
      setPegawai((prev) => ({
        id: currentUser.pegawai_id ?? prev?.id ?? antrian?.pegawai_id ?? 0,
        user_id: currentUser.id,
        nip: currentUser.nip ?? '',
        nama: currentUser.nama,
        jabatan: (currentUser.jabatan || currentUser.role || 'Apoteker') as string,
        email: currentUser.email,
      }));
    }

    const nowIso = new Date().toISOString().slice(0, 19).replace('T', ' ');
    if (newStatus === 'Diproses' && !waktuMulai) {
      setWaktuMulai(nowIso);
    } else if (newStatus === 'Selesai' && !waktuSelesai) {
      setWaktuSelesai(nowIso);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!antrian) return;
    setSubmitting(true);
    setNotification(null);

    // Kirim pegawai.id milik user login (bukan users.id), atau pegawai yang
    // sudah tercatat pada antrian. Null berarti biarkan backend menentukan.
    const targetPegawaiId =
      currentUser?.pegawai_id ?? antrian.pegawai_id ?? (pegawai?.id ? pegawai.id : null);

    try {
      const res = await fetch(`/api/antrian-apotek/${antrian.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': csrfToken(),
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          no_antrian_apotek: antrian.no_antrian_apotek,
          resep_id: antrian.resep_id,
          pasien_id: antrian.pasien_id,
          status,
          waktu_mulai: waktuMulai || null,
          waktu_selesai: waktuSelesai || null,
          pegawai_id: targetPegawaiId,
        }),
      });

      if (res.ok) {
        setNotification({ type: 'success', message: 'Status penyiapan obat dan apoteker penanggung jawab berhasil diperbarui.' });
        loadData();
      } else {
        const err = await res.json();
        setNotification({ type: 'error', message: err.message ?? 'Gagal memperbarui antrian apotek' });
      }
    } catch {
      setNotification({ type: 'error', message: 'Gagal terhubung ke server' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <AppLayout breadcrumbs={breadcrumbs}>
        <Head title="Proses Antrian Apotek" />
        <div className="p-6">
          <div className="h-8 w-52 bg-slate-200 rounded animate-pulse mb-6" />
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-7 h-96 bg-white border border-slate-200 rounded-lg animate-pulse" />
            <div className="md:col-span-5 h-80 bg-white border border-slate-200 rounded-lg animate-pulse" />
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!antrian) {
    return (
      <AppLayout breadcrumbs={breadcrumbs}>
        <Head title="Antrian Tidak Ditemukan" />
        <div className="p-6 text-center py-16">
          <p className="text-slate-600 dark:text-muted-foreground mb-4">Antrian apotek tidak ditemukan.</p>
          <Link href="/antrian-apotek">
            <Button variant="outline">Kembali ke Antrian Apotek</Button>
          </Link>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title={`Proses Antrian ${antrian.no_antrian_apotek}`} />
      <div className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/antrian-apotek">
            <Button variant="ghost" size="sm" aria-label="Kembali ke antrian apotek">
              <ChevronLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-semibold text-slate-900 dark:text-foreground">
              Antrian Farmasi: {antrian.no_antrian_apotek}
            </h1>
            <StatusBadge status={antrian.status} />
          </div>
        </div>

        {notification && (
          <div
            className={`p-3.5 rounded-md mb-6 flex items-start gap-2.5 text-sm ${
              notification.type === 'success'
                ? 'bg-teal-50 text-teal-800 border border-teal-200 dark:bg-[#00818A]/20 dark:text-[#DBEDF3] dark:border-[#00818A]/50'
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}
          >
            {notification.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-teal-600" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
            )}
            <span>{notification.message}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Kolom Kiri: Rincian Resep & Terapi */}
          <div className="md:col-span-7 space-y-6">
            <div className="bg-white dark:bg-card border border-slate-200 dark:border-border rounded-lg shadow-xs p-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
                <div>
                  <h2 className="text-base font-semibold text-slate-900 dark:text-foreground">
                    Resep Medis Pasien
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-muted-foreground">
                    No. Resep: RSP-{String(antrian.resep_id).padStart(4, '0')}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-500 block">Nama Pasien:</span>
                  <span className="font-semibold text-slate-900 dark:text-foreground text-sm">
                    {antrian.pasien?.nama ?? `Pasien #${antrian.pasien_id}`}
                  </span>
                  {antrian.pasien?.no_rm && (
                    <span className="text-xs font-mono text-slate-500 block">
                      {antrian.pasien.no_rm}
                    </span>
                  )}
                </div>
              </div>

              {antrian.resep?.catatan_dokter && (
                <div className="mb-5 bg-amber-50 p-3 rounded border border-amber-200 text-xs text-amber-900">
                  <strong className="block mb-0.5">Catatan Khusus Dokter:</strong>
                  {antrian.resep.catatan_dokter}
                </div>
              )}

              <div>
                <span className="text-xs font-semibold text-slate-600 dark:text-muted-foreground uppercase tracking-wider block mb-3">
                  Daftar Obat yang Harus Disiapkan
                </span>
                <div className="border border-slate-200 dark:border-border bg-white dark:bg-card rounded-md overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 dark:bg-secondary/60 border-b border-slate-200 dark:border-border text-xs font-medium text-slate-600 dark:text-muted-foreground">
                      <tr>
                        <th className="px-4 py-2.5 text-left">Kode</th>
                        <th className="px-4 py-2.5 text-left">Nama Obat</th>
                        <th className="px-4 py-2.5 text-center">Jumlah</th>
                        <th className="px-4 py-2.5 text-left">Aturan Pakai</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {details.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="px-4 py-8 text-center text-slate-400 dark:text-muted-foreground text-xs">
                            Tidak ada item obat tercatat pada resep ini.
                          </td>
                        </tr>
                      ) : (
                        details.map((d) => (
                          <tr key={d.id} className="hover:bg-slate-50 dark:hover:bg-accent/40">
                            <td className="px-4 py-2.5 font-mono text-xs text-slate-600 dark:text-muted-foreground">
                              {d.obat?.kode_obat ?? '-'}
                            </td>
                            <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-foreground">
                              {d.obat?.nama_obat ?? `Obat #${d.obat_id}`}
                            </td>
                            <td className="px-4 py-2.5 text-center font-bold text-slate-800 dark:text-foreground">
                              {d.jumlah}
                            </td>
                            <td className="px-4 py-2.5 text-slate-700 text-xs">
                              {d.aturan_pakai}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Pengendali Status Racik */}
          <div className="md:col-span-5 space-y-6">
            <form onSubmit={handleSave} className="bg-white dark:bg-card border border-slate-200 dark:border-border rounded-lg shadow-xs p-6 space-y-5">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-foreground">
                  Proses Dispensing Farmasi
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Perbarui tahapan pengerjaan obat dan apoteker yang bertanggung jawab
                </p>
              </div>

              {/* Status */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-sm font-medium text-slate-700 dark:text-foreground">
                    Tahapan Pengerjaan <span className="text-red-500">*</span>
                  </label>
                  <StatusBadge status={status} />
                </div>
                <select
                  value={status}
                  onChange={(e) => handleStatusChange(e.target.value)}
                  className="w-full border border-slate-200 dark:border-border dark:bg-card dark:text-foreground rounded-md px-3 py-2 text-sm text-slate-900 dark:text-foreground bg-white dark:bg-card dark:border-border focus:outline-none focus:ring-2 focus:ring-primary/30"
                >
                  <option value="Menunggu Racik">Menunggu Racik</option>
                  <option value="Diproses">Diproses (Sedang Diracik)</option>
                  <option value="Siap Diambil">Siap Diambil (Telah Selesai Diracik)</option>
                  <option value="Selesai">Selesai (Sudah Diserahkan ke Pasien)</option>
                </select>
              </div>

              {/* Apoteker Penanggung Jawab */}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-foreground mb-1">
                  Apoteker Penanggung Jawab
                </label>
                <div className="w-full border border-slate-200 dark:border-border dark:bg-card dark:text-foreground rounded-md px-3 py-2 text-sm text-slate-900 dark:text-foreground bg-slate-50 dark:bg-muted/50">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">
                      {pegawai?.nama || 'Belum ditetapkan'}
                    </span>
                    {currentUser && pegawai?.user_id === currentUser.id && (
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-teal-100 text-teal-800 dark:bg-[#00818A]/30 dark:text-[#DBEDF3]">
                        Anda (Sedang Login)
                      </span>
                    )}
                  </div>
                  {pegawai?.jabatan && (
                    <span className="text-xs font-mono text-slate-600 dark:text-muted-foreground block mt-1">
                      Jabatan: {pegawai.jabatan}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Otomatis berganti ke akun Anda ({currentUser?.nama ?? 'user login'}) saat tahapan pengerjaan diubah.
                </p>
              </div>

              {/* Timestamp Tracking */}
              <div className="pt-2 border-t border-slate-100 space-y-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 block">
                  Pencatatan Waktu
                </span>

                <div>
                  <label className="block text-xs text-slate-500 mb-1">Waktu Resep Masuk:</label>
                  <div className="text-sm font-mono text-slate-800 bg-slate-50 px-3 py-2 rounded border border-slate-200">
                    {waktuMulai ? formatDateTime(waktuMulai) : 'Belum dimulai'}
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-slate-500 mb-1">Waktu Selesai Penyerahan:</label>
                  <div className="text-sm font-mono text-slate-800 bg-slate-50 px-3 py-2 rounded border border-slate-200">
                    {waktuSelesai ? formatDateTime(waktuSelesai) : 'Belum selesai'}
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <Button type="submit" disabled={submitting} className="w-full">
                  {submitting ? 'Menyimpan...' : 'Simpan Status Farmasi'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
