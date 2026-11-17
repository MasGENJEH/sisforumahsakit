import { useEffect, useState, useCallback } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Plus, Trash2, Calendar } from 'lucide-react';
import { Pagination } from '@/components/shared/Pagination';
import { ConfirmModal } from '@/components/shared/ConfirmModal';
import { formatDate } from '@/lib/utils';
import type { BreadcrumbItem } from '@/types';

interface PegawaiRuangan {
  id: number;
  pegawai_id: number;
  ruang_rawat_inap_id: number;
  shift: 'Pagi' | 'Siang' | 'Malam';
  tanggal_tugas: string;
  pegawai?: {
    nama: string;
    nip: string;
    jabatan: string;
  };
  ruang_rawat_inap?: {
    nama_ruangan: string;
    kode_ruang: string;
    kelas: string;
  };
}

interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Rawat Inap', href: '#' },
  { title: 'Jadwal Shift', href: '/pegawai-ruangan' },
];

const SHIFT_STYLE: Record<string, string> = {
  Pagi: 'bg-amber-50 text-amber-800 border-amber-200',
  Siang: 'bg-blue-50 text-blue-800 border-blue-200',
  Malam: 'bg-purple-50 text-purple-800 border-purple-200',
};

export default function PegawaiRuanganIndex() {
  const today = new Date().toISOString().split('T')[0];
  const [data, setData] = useState<PegawaiRuangan[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ current_page: 1, last_page: 1, per_page: 10, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tanggalFilter, setTanggalFilter] = useState('');
  const [shiftFilter, setShiftFilter] = useState('');
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<PegawaiRuangan | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchData = useCallback(() => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams({ page: String(page) });
    if (tanggalFilter) params.set('tanggal_tugas', tanggalFilter);
    if (shiftFilter) params.set('shift', shiftFilter);

    fetch(`/api/pegawai-ruangan?${params}`)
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
      .catch(() => setError('Gagal memuat jadwal shift'))
      .finally(() => setLoading(false));
  }, [page, tanggalFilter, shiftFilter]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const csrfToken = (document.querySelector('meta[name=csrf-token]') as HTMLMetaElement)?.content ?? '';
    try {
      const res = await fetch(`/api/pegawai-ruangan/${deleteTarget.id}`, {
        method: 'DELETE',
        headers: { 'X-CSRF-TOKEN': csrfToken },
      });
      if (res.ok) {
        setDeleteTarget(null);
        fetchData();
      } else {
        setError('Gagal menghapus jadwal');
        setDeleteTarget(null);
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Jadwal Shift Perawat Ruangan" />
      <div className="p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-6">
          <div>
            <h1 className="text-xl font-semibold text-slate-900 dark:text-foreground">Jadwal Shift Perawat & Ruangan</h1>
            <p className="text-sm text-slate-500 mt-1">
              Alokasi penugasan perawat dan staf pada masing-masing kamar rawat inap
            </p>
          </div>
          <Link href="/pegawai-ruangan/tambah">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Plot Shift Baru
            </Button>
          </Link>
        </div>

        {/* Filters */}
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-md px-2.5 py-1">
            <span className="text-xs text-slate-500 dark:text-muted-foreground">Tanggal Tugas:</span>
            <input
              type="date"
              value={tanggalFilter}
              onChange={(e) => { setTanggalFilter(e.target.value); setPage(1); }}
              className="text-sm text-slate-800 bg-transparent focus:outline-none"
            />
          </div>

          <select
            value={shiftFilter}
            onChange={(e) => { setShiftFilter(e.target.value); setPage(1); }}
            className="border border-slate-200 rounded-md px-3 py-2 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            <option value="">Semua Shift</option>
            <option value="Pagi">Pagi (07:00 - 14:00)</option>
            <option value="Siang">Siang (14:00 - 21:00)</option>
            <option value="Malam">Malam (21:00 - 07:00)</option>
          </select>

          {(tanggalFilter || shiftFilter) && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => { setTanggalFilter(''); setShiftFilter(''); setPage(1); }}
            >
              Reset Filter
            </Button>
          )}
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300 dark:border dark:border-red-800/50 text-sm rounded-md p-3 mb-4 flex items-center justify-between">
            <span>{error}</span>
            <button type="button" className="text-red-500 underline text-xs" onClick={fetchData}>Coba lagi</button>
          </div>
        )}

        <div className="border border-slate-200 dark:border-border bg-white dark:bg-card rounded-lg overflow-hidden shadow-xs bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-secondary/60 border-b border-slate-200 dark:border-border">
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Tanggal Tugas</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Nama Perawat / Pegawai</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Ruangan Rawat Inap</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Shift</th>
                <th className="text-right px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} className="border-b border-slate-100 animate-pulse">
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-28" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-40" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-36" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-20" /></td>
                    <td className="px-4 py-3 text-right"><div className="h-8 bg-slate-100 rounded w-16 ml-auto" /></td>
                  </tr>
                ))
              ) : data.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-slate-400 dark:text-muted-foreground">
                    Belum ada jadwal shift tercatat.{' '}
                    <Link href="/pegawai-ruangan/tambah" className="text-primary underline">Plot shift sekarang</Link>
                  </td>
                </tr>
              ) : (
                data.map((item) => (
                  <tr key={item.id} className="border-b border-slate-100 dark:border-border/40 hover:bg-slate-50 dark:hover:bg-accent/40 dark:hover:bg-accent/40 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-slate-700 dark:text-foreground">
                      {formatDate(item.tanggal_tugas)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900 dark:text-foreground">
                        {item.pegawai?.nama ?? `Pegawai #${item.pegawai_id}`}
                      </div>
                      {item.pegawai?.nip && (
                        <div className="text-xs text-slate-500 font-mono">
                          NIP: {item.pegawai.nip}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-700 dark:text-foreground">
                      <div className="font-medium">
                        {item.ruang_rawat_inap?.nama_ruangan ?? `Ruang #${item.ruang_rawat_inap_id}`}
                      </div>
                      {item.ruang_rawat_inap?.kelas && (
                        <div className="text-xs text-slate-500 dark:text-muted-foreground">
                          {item.ruang_rawat_inap.kelas} ({item.ruang_rawat_inap.kode_ruang})
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${SHIFT_STYLE[item.shift] ?? 'bg-slate-100 text-slate-700 dark:text-foreground'}`}>
                        {item.shift}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        onClick={() => setDeleteTarget(item)}
                        aria-label="Hapus jadwal"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {!loading && meta.last_page > 1 && (
          <div className="mt-4">
            <Pagination meta={meta} onPageChange={(p) => setPage(p)} />
          </div>
        )}
      </div>

      <ConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Hapus Jadwal Shift"
        description="Yakin ingin membatalkan jadwal shift perawat ini?"
        confirmLabel="Hapus Jadwal"
        loading={deleting}
      />
    </AppLayout>
  );
}
