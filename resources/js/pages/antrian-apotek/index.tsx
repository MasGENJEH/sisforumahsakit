import { useEffect, useState, useCallback } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, PlayCircle } from 'lucide-react';
import { Pagination } from '@/components/shared/Pagination';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatDateTime } from '@/lib/utils';
import type { BreadcrumbItem } from '@/types';

interface AntrianApotek {
  id: number;
  no_antrian_apotek: string;
  resep_id: number;
  pasien_id: number;
  pegawai_id?: number | null;
  status: 'Menunggu Racik' | 'Diproses' | 'Siap Diambil' | 'Selesai';
  waktu_mulai?: string | null;
  waktu_selesai?: string | null;
  pasien?: {
    nama: string;
    no_rm: string;
  };
  pegawai?: {
    nama: string;
  };
}

interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Apotek & Farmasi', href: '#' },
  { title: 'Antrian Apotek', href: '/antrian-apotek' },
];

export default function AntrianApotekIndex() {
  const [data, setData] = useState<AntrianApotek[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ current_page: 1, last_page: 1, per_page: 10, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [page, setPage] = useState(1);

  const fetchData = useCallback(() => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams({ page: String(page) });
    if (statusFilter) params.set('status', statusFilter);
    if (search) params.set('search', search);

    fetch(`/api/antrian-apotek?${params}`)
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
      .catch(() => setError('Gagal memuat antrian apotek'))
      .finally(() => setLoading(false));
  }, [page, statusFilter, search]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Antrian Farmasi & Racik Obat" />
      <div className="p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-6">
          <div>
            <h1 className="text-xl font-semibold text-slate-900 dark:text-foreground">Antrian Farmasi & Apotek</h1>
            <p className="text-sm text-slate-500 mt-1">
              Pantau antrian penyiapan, peracikan, dan penyerahan obat ke pasien
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-muted-foreground" />
              <Input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Cari no antrian..."
                className="pl-9 w-44"
              />
            </div>
            <Button type="submit" variant="outline">Cari</Button>
          </form>

          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="border border-slate-200 rounded-md px-3 py-2 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            <option value="">Semua Status</option>
            <option value="Menunggu Racik">Menunggu Racik</option>
            <option value="Diproses">Diproses</option>
            <option value="Siap Diambil">Siap Diambil</option>
            <option value="Selesai">Selesai</option>
          </select>

          {(statusFilter || search) && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => { setStatusFilter(''); setSearch(''); setSearchInput(''); setPage(1); }}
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
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">No. Antrian</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Pasien</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Status</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Mulai Racik</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Selesai</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Apoteker</th>
                <th className="text-right px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} className="border-b border-slate-100 animate-pulse">
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-16" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-36" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-24" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-28" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-28" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-24" /></td>
                    <td className="px-4 py-3 text-right"><div className="h-8 bg-slate-100 rounded w-20 ml-auto" /></td>
                  </tr>
                ))
              ) : data.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-400 dark:text-muted-foreground">
                    Belum ada antrian apotek yang aktif saat ini.
                  </td>
                </tr>
              ) : (
                data.map((item) => (
                  <tr key={item.id} className="border-b border-slate-100 dark:border-border/40 hover:bg-slate-50 dark:hover:bg-accent/40 dark:hover:bg-accent/40 transition-colors">
                    <td className="px-4 py-3 font-mono font-bold text-sm text-slate-900 dark:text-foreground">
                      {item.no_antrian_apotek}
                    </td>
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
                    <td className="px-4 py-3">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-muted-foreground text-xs">
                      {item.waktu_mulai ? formatDateTime(item.waktu_mulai) : '-'}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-muted-foreground text-xs">
                      {item.waktu_selesai ? formatDateTime(item.waktu_selesai) : '-'}
                    </td>
                    <td className="px-4 py-3 text-slate-700 text-xs">
                      {item.pegawai?.nama ?? '-'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link href={`/antrian-apotek/${item.id}`}>
                        <Button size="sm" variant="outline" className="gap-1 text-xs">
                          <PlayCircle className="w-3.5 h-3.5" />
                          Proses Racik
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
