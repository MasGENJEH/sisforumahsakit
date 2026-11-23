import { useEffect, useState, useCallback } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Plus, Eye } from 'lucide-react';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatDateTime } from '@/lib/utils';
import { Pagination } from '@/components/shared/Pagination';
import type { BreadcrumbItem } from '@/types';

interface RawatInapItem {
  id: number;
  pasien_id: number;
  ruang_rawat_inap_id: number;
  dokter_pj_id: number;
  tgl_masuk: string;
  tgl_keluar?: string | null;
  status: 'Dirawat' | 'Selesai' | 'Pulang' | 'Rujuk';
  pasien?: {
    nama: string;
    no_rm: string;
  };
  ruang_rawat_inap?: {
    nama_ruangan: string;
    kelas: string;
    kode_ruang: string;
  };
  dokter_pj?: {
    nama: string;
  };
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Rawat Inap', href: '#' },
  { title: 'Pendaftaran Rawat Inap', href: '/rawat-inap' },
];

export default function RawatInapIndex() {
  const [data, setData] = useState<RawatInapItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  interface PaginationMeta {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  }

  const [meta, setMeta] = useState<PaginationMeta>({ current_page: 1, last_page: 1, per_page: 15, total: 0 });

  const fetchData = useCallback(() => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams();
    if (statusFilter) params.set('status', statusFilter);
    params.set('page', String(page));

    fetch(`/api/pendaftaran-rawat-inap?${params}`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP error ${r.status}`);
        return r.json();
      })
      .then((json) => {
        const list = Array.isArray(json?.data) ? json.data : Array.isArray(json) ? json : [];
        setData(list);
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
      .catch((err) => {
        setData([]);
        setError(err instanceof Error ? err.message : 'Gagal memuat data pendaftaran rawat inap.');
      })
      .finally(() => setLoading(false));
  }, [statusFilter, page]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Pendaftaran Pasien Rawat Inap" />
      <div className="p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-4">
          <div>
            <h1 className="text-xl font-semibold text-slate-900 dark:text-foreground">Pendaftaran Pasien Rawat Inap</h1>
            <p className="text-sm text-slate-500 mt-1">
              Catatan admisi rawat inap, kamar perawatan, dan dokter penanggung jawab pelayanan (DPJP)
            </p>
          </div>
          <Link href="/rawat-inap/tambah">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Admisi Pasien Baru
            </Button>
          </Link>
        </div>

        {/* Filter */}
        <div className="mb-4 flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-slate-200 rounded-md px-3 py-2 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            <option value="">Semua Status Admisi</option>
            <option value="Dirawat">Dirawat</option>
            <option value="Selesai">Selesai</option>
            <option value="Pulang">Pulang</option>
            <option value="Rujuk">Rujuk</option>
          </select>
        </div>

        <div className="border border-slate-200 dark:border-border bg-white dark:bg-card rounded-lg overflow-hidden shadow-xs bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-secondary/60 border-b border-slate-200 dark:border-border">
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Nama Pasien</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Kamar & Kelas</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Dokter PJ (DPJP)</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Tanggal Masuk</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Tanggal Keluar</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Status</th>
                <th className="text-right px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} className="border-b border-slate-100 animate-pulse">
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-36" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-32" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-36" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-28" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-28" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-20" /></td>
                    <td className="px-4 py-3 text-right"><div className="h-8 bg-slate-100 rounded w-16 ml-auto" /></td>
                  </tr>
                ))
              ) : (!Array.isArray(data) || data.length === 0) ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-400 dark:text-muted-foreground">
                    Belum ada data pendaftaran rawat inap aktif.{' '}
                    <Link href="/rawat-inap/tambah" className="text-primary underline">Admisi pasien baru</Link>
                  </td>
                </tr>
              ) : (
                data.map((item) => (
                  <tr key={item.id} className="border-b border-slate-100 dark:border-border/40 hover:bg-slate-50 dark:hover:bg-accent/40 dark:hover:bg-accent/40 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900 dark:text-foreground">
                        {item.pasien?.nama ?? `Pasien #${item.pasien_id}`}
                      </div>
                      {item.pasien?.no_rm && (
                        <div className="text-xs font-mono text-slate-500 dark:text-muted-foreground">
                          {item.pasien.no_rm}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-700 dark:text-foreground">
                      <div className="font-medium">
                        {item.ruang_rawat_inap?.nama_ruangan ?? `Kamar #${item.ruang_rawat_inap_id}`}
                      </div>
                      {item.ruang_rawat_inap?.kelas && (
                        <div className="text-xs text-slate-500 dark:text-muted-foreground">
                          {item.ruang_rawat_inap.kelas}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-700 dark:text-foreground">
                      {item.dokter_pj?.nama ?? `Dokter #${item.dokter_pj_id}`}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-muted-foreground text-xs font-mono">
                      {formatDateTime(item.tgl_masuk)}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-muted-foreground text-xs font-mono">
                      {item.tgl_keluar ? formatDateTime(item.tgl_keluar) : '-'}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link href={`/rawat-inap/${item.id}`}>
                        <Button size="sm" variant="outline" className="gap-1 text-xs">
                          <Eye className="w-3.5 h-3.5" />
                          Rincian
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {!loading && meta.last_page > 1 && (
          <div className="mt-4 flex items-center justify-between">
            <Pagination meta={meta} onPageChange={(p) => setPage(p)} />
          </div>
        )}
      </div>
    </AppLayout>
  );
}
