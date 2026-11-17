import { useEffect, useState, useCallback } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Eye, FileText } from 'lucide-react';
import { Pagination } from '@/components/shared/Pagination';
import { formatDate } from '@/lib/utils';
import type { BreadcrumbItem } from '@/types';

interface ResepItem {
  id: number;
  antrian_dokter_id: number;
  catatan_dokter?: string | null;
  created_at: string;
  antrian_dokter?: {
    no_antrian: string;
    tanggal_kunjungan: string;
    pasien?: {
      nama: string;
      no_rm: string;
    };
    dokter?: {
      nama: string;
    };
  };
}

interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Rawat Jalan', href: '#' },
  { title: 'Resep Obat', href: '/resep-obat' },
];

export default function ResepObatIndex() {
  const [data, setData] = useState<ResepItem[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ current_page: 1, last_page: 1, per_page: 10, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const fetchData = useCallback(() => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams({ page: String(page) });

    fetch(`/api/resep-obat?${params}`)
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
      .catch(() => setError('Gagal memuat daftar resep obat'))
      .finally(() => setLoading(false));
  }, [page]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Daftar Resep Obat" />
      <div className="p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-6">
          <div>
            <h1 className="text-xl font-semibold text-slate-900 dark:text-foreground">Arsip Resep Obat Pasien</h1>
            <p className="text-sm text-slate-500 mt-1">Daftar resep yang diterbitkan dokter selama rawat jalan</p>
          </div>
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
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">ID Resep</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">No. Antrian</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Pasien</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Dokter</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Tanggal</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Catatan</th>
                <th className="text-right px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} className="border-b border-slate-100 animate-pulse">
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-16" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-20" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-36" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-36" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-24" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-44" /></td>
                    <td className="px-4 py-3 text-right"><div className="h-8 bg-slate-100 rounded w-16 ml-auto" /></td>
                  </tr>
                ))
              ) : data.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-400 dark:text-muted-foreground">
                    Belum ada data resep obat tercatat.
                  </td>
                </tr>
              ) : (
                data.map((item) => (
                  <tr key={item.id} className="border-b border-slate-100 dark:border-border/40 hover:bg-slate-50 dark:hover:bg-accent/40 dark:hover:bg-accent/40 transition-colors">
                    <td className="px-4 py-3 font-mono font-bold text-xs text-slate-800 dark:text-foreground">
                      RSP-{String(item.id).padStart(4, '0')}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-700 dark:text-foreground">
                      {item.antrian_dokter?.no_antrian ?? `#${item.antrian_dokter_id}`}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900 dark:text-foreground">
                        {item.antrian_dokter?.pasien?.nama ?? '-'}
                      </div>
                      {item.antrian_dokter?.pasien?.no_rm && (
                        <div className="text-xs font-mono text-slate-500 dark:text-muted-foreground">
                          {item.antrian_dokter.pasien.no_rm}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-700 dark:text-foreground">
                      {item.antrian_dokter?.dokter?.nama ?? '-'}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-muted-foreground text-xs">
                      {formatDate(item.created_at)}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-muted-foreground text-xs max-w-xs truncate" title={item.catatan_dokter ?? ''}>
                      {item.catatan_dokter || '-'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link href={`/resep-obat/${item.id}`}>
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
          <div className="mt-4">
            <Pagination meta={meta} onPageChange={(p) => setPage(p)} />
          </div>
        )}
      </div>
    </AppLayout>
  );
}
