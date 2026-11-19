import { useEffect, useState, useCallback } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Plus, Pencil, Trash2, Bed, AlertCircle } from 'lucide-react';
import { Pagination } from '@/components/shared/Pagination';
import { ConfirmModal } from '@/components/shared/ConfirmModal';
import { formatRupiah } from '@/lib/utils';
import type { BreadcrumbItem } from '@/types';

export const KELAS_RAWAT_INAP = ['VVIP', 'VIP', 'Kelas 1', 'Kelas 2', 'Kelas 3'] as const;

interface RuangRawatInap {
  id: number;
  kode_ruang: string;
  nama_ruangan: string;
  kelas: 'VVIP' | 'VIP' | 'Kelas 1' | 'Kelas 2' | 'Kelas 3';
  kapasitas: number;
  terisi: number;
  tarif_per_hari: number | string;
}

interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Rawat Inap', href: '#' },
  { title: 'Ruang Rawat Inap', href: '/ruang-rawat-inap' },
];

export default function RuangRawatInapIndex() {
  interface SummaryKelas {
    kelas: string;
    total_rooms: number;
    total_kapasitas: number;
    total_terisi: number;
  }

  const [data, setData] = useState<RuangRawatInap[]>([]);
  const [summaryData, setSummaryData] = useState<SummaryKelas[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ current_page: 1, last_page: 1, per_page: 10, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<RuangRawatInap | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchSummary = useCallback(() => {
    fetch('/api/ruang-rawat-inap/summary')
      .then((r) => r.json())
      .then((json) => {
        setSummaryData(json ?? []);
      })
      .catch(() => {
        // Summary gagal tidak boleh menghentikan aplikasi; biarkan classSummary kosong
        setSummaryData([]);
      });
  }, []);

  const fetchData = useCallback(() => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams({ page: String(page) });

    fetch(`/api/ruang-rawat-inap?${params}`)
      .then((r) => r.json())
      .then((json) => {
        setData(json.data ?? []);
        if (json.meta) setMeta(json.meta);
        else if (json.current_page) {
          setMeta({
            current_page: json.current_page,
            last_page: json.last_page,
            per_page: json.per_page,
            total: json.total,
          });
        }
      })
      .catch(() => setError('Gagal memuat data ruang rawat inap'))
      .finally(() => setLoading(false));
  }, [page]);

  useEffect(() => {
    fetchData();
    fetchSummary();
  }, [fetchData, fetchSummary]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const csrfToken = (document.querySelector('meta[name=csrf-token]') as HTMLMetaElement)?.content ?? '';
    try {
      const res = await fetch(`/api/ruang-rawat-inap/${deleteTarget.id}`, {
        method: 'DELETE',
        headers: { 'X-CSRF-TOKEN': csrfToken },
      });
      if (res.ok) {
        setDeleteTarget(null);
        fetchData();
        fetchSummary();
      } else {
        setError('Gagal menghapus ruang rawat inap');
        setDeleteTarget(null);
      }
    } finally {
      setDeleting(false);
    }
  };

  // Group summary per class (from full dataset via summary endpoint)
  const classSummary = KELAS_RAWAT_INAP.map((kls) => {
    const summary = summaryData.find((s) => s.kelas === kls);
    const totalKapasitas = summary ? Number(summary.total_kapasitas) : 0;
    const totalTerisi = summary ? Number(summary.total_terisi) : 0;
    const sisa = totalKapasitas - totalTerisi;
    return {
      kelas: kls,
      totalRooms: summary ? Number(summary.total_rooms) : 0,
      totalKapasitas,
      totalTerisi,
      sisa: Math.max(0, sisa),
    };
  });

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Ketersediaan Ruang Rawat Inap" />
      <div className="p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-6">
          <div>
            <h1 className="text-xl font-semibold text-slate-900 dark:text-foreground">Kamar & Tempat Tidur Rawat Inap</h1>
            <p className="text-sm text-slate-500 mt-1">
              Monitoring okupansi tempat tidur (BOR) dan manajemen kamar rawat inap
            </p>
          </div>
          <Link href="/ruang-rawat-inap/tambah">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Tambah Kamar
            </Button>
          </Link>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300 dark:border dark:border-red-800/50 text-sm rounded-md p-3 mb-6 flex items-center justify-between">
            <span>{error}</span>
            <button type="button" className="text-red-500 underline text-xs" onClick={fetchData}>Coba lagi</button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Tabel Kamar (65%) */}
          <div className="lg:col-span-8 space-y-4">
            <div className="border border-slate-200 dark:border-border bg-white dark:bg-card rounded-lg overflow-hidden shadow-xs bg-white">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 dark:bg-secondary/60 border-b border-slate-200 dark:border-border">
                    <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Kode</th>
                    <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Nama Kamar</th>
                    <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Kelas</th>
                    <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Kapasitas & Okupansi</th>
                    <th className="text-right px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Tarif/Hari</th>
                    <th className="text-right px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i} className="border-b border-slate-100 animate-pulse">
                        <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-16" /></td>
                        <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-36" /></td>
                        <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-20" /></td>
                        <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-32" /></td>
                        <td className="px-4 py-3 text-right"><div className="h-4 bg-slate-100 rounded w-24 ml-auto" /></td>
                        <td className="px-4 py-3 text-right"><div className="h-8 bg-slate-100 rounded w-16 ml-auto" /></td>
                      </tr>
                    ))
                  ) : data.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center text-slate-400 dark:text-muted-foreground">
                        Belum ada data kamar rawat inap.{' '}
                        <Link href="/ruang-rawat-inap/tambah" className="text-primary underline">Tambah sekarang</Link>
                      </td>
                    </tr>
                  ) : (
                    data.map((item) => {
                      const isFull = item.terisi >= item.kapasitas;
                      const percent = Math.min(100, Math.round((item.terisi / Math.max(1, item.kapasitas)) * 100));

                      return (
                        <tr key={item.id} className="border-b border-slate-100 dark:border-border/40 hover:bg-slate-50 dark:hover:bg-accent/40 dark:hover:bg-accent/40 transition-colors">
                          <td className="px-4 py-3 font-mono font-bold text-xs text-slate-800 dark:text-foreground">
                            {item.kode_ruang}
                          </td>
                          <td className="px-4 py-3 font-medium text-slate-900 dark:text-foreground">
                            {item.nama_ruangan}
                          </td>
                          <td className="px-4 py-3">
                            <span className="inline-flex px-2 py-0.5 rounded text-xs font-semibold bg-slate-100 text-slate-800 dark:text-foreground">
                              {item.kelas}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <div className="w-24 bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200">
                                <div
                                  className={`h-2 rounded-full transition-all ${
                                    isFull ? 'bg-red-500' : 'bg-teal-600'
                                  }`}
                                  style={{ width: `${percent}%` }}
                                />
                              </div>
                              <span className={`text-xs font-mono font-medium ${isFull ? 'text-red-600' : 'text-slate-600'}`}>
                                {item.terisi}/{item.kapasitas} ({percent}%)
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right font-medium text-slate-800 dark:text-foreground">
                            {formatRupiah(Number(item.tarif_per_hari))}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Link href={`/ruang-rawat-inap/${item.id}/edit`}>
                                <Button variant="ghost" size="sm" aria-label="Edit kamar">
                                  <Pencil className="w-3.5 h-3.5" />
                                </Button>
                              </Link>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                onClick={() => setDeleteTarget(item)}
                                aria-label="Hapus kamar"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {!loading && meta.last_page > 1 && (
              <Pagination meta={meta} onPageChange={(p) => setPage(p)} />
            )}
          </div>

          {/* Right Column: Ringkasan Kapasitas per Kelas (35%) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white dark:bg-card border border-slate-200 dark:border-border rounded-lg shadow-xs p-5">
              <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
                <Bed className="w-4 h-4 text-teal-700" />
                <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-800 dark:text-foreground">
                  Kapasitas per Kelas
                </h2>
              </div>

              <div className="space-y-3.5">
                {classSummary.map((cs) => {
                  const percent = cs.totalKapasitas > 0 ? Math.round((cs.totalTerisi / cs.totalKapasitas) * 100) : 0;
                  return (
                    <div key={cs.kelas} className="p-3 bg-slate-50 border border-slate-200 rounded-md">
                      <div className="flex items-center justify-between text-sm mb-1.5">
                        <span className="font-semibold text-slate-800 dark:text-foreground">{cs.kelas}</span>
                        <span className="text-xs font-mono text-slate-500 dark:text-muted-foreground">
                          {cs.sisa} bed kosong
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden mb-1.5">
                        <div
                          className={`h-1.5 rounded-full ${
                            percent >= 100 ? 'bg-red-500' : 'bg-teal-600'
                          }`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-muted-foreground">
                        <span>Terisi: {cs.totalTerisi} / {cs.totalKapasitas}</span>
                        <span className="font-semibold">{percent}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Hapus Kamar Rawat Inap"
        description={`Yakin ingin menghapus kamar "${deleteTarget?.nama_ruangan}" (${deleteTarget?.kode_ruang})?`}
        confirmLabel="Hapus Kamar"
        loading={deleting}
      />
    </AppLayout>
  );
}
