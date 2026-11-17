import { useEffect, useState, useCallback } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Search, Eye, Trash2 } from 'lucide-react';
import { ConfirmModal } from '@/components/shared/ConfirmModal';
import { Pagination } from '@/components/shared/Pagination';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatDate } from '@/lib/utils';
import type { BreadcrumbItem } from '@/types';

interface AntrianDokter {
  id: number;
  no_antrian: string;
  pasien_id: number;
  dokter_id: number;
  tanggal_kunjungan: string;
  keluhan: string;
  diagnosa?: string | null;
  status: 'Menunggu' | 'Dipanggil' | 'Selesai' | 'Batal';
  pasien?: {
    id: number;
    no_rm: string;
    nama: string;
  };
  dokter?: {
    id: number;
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
  { title: 'Rawat Jalan', href: '#' },
  { title: 'Antrian Dokter', href: '/antrian-dokter' },
];

export default function AntrianDokterIndex() {
  const today = new Date().toISOString().split('T')[0];
  const [data, setData] = useState<AntrianDokter[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ current_page: 1, last_page: 1, per_page: 10, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [tanggalFilter, setTanggalFilter] = useState(today);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<AntrianDokter | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchData = useCallback(() => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams({ page: String(page) });
    if (tanggalFilter) params.set('tanggal_kunjungan', tanggalFilter);
    if (statusFilter) params.set('status', statusFilter);
    if (search) params.set('search', search);

    fetch(`/api/antrian-dokter?${params}`)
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
      .catch(() => setError('Gagal memuat antrian dokter'))
      .finally(() => setLoading(false));
  }, [page, tanggalFilter, statusFilter, search]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const csrfToken = (document.querySelector('meta[name=csrf-token]') as HTMLMetaElement)?.content ?? '';
    try {
      const res = await fetch(`/api/antrian-dokter/${deleteTarget.id}`, {
        method: 'DELETE',
        headers: { 'X-CSRF-TOKEN': csrfToken },
      });
      if (res.ok) {
        setDeleteTarget(null);
        fetchData();
      } else {
        setError('Gagal membatalkan antrian');
        setDeleteTarget(null);
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Antrian Poliklinik & Dokter" />
      <div className="p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-6">
          <div>
            <h1 className="text-xl font-semibold text-slate-900 dark:text-foreground">Antrian Pelayanan Dokter</h1>
            <p className="text-sm text-slate-500 mt-1">Daftar antrian pemeriksaan pasien poliklinik rawat jalan</p>
          </div>
          <Link href="/antrian-dokter/tambah">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Daftar Antrian Baru
            </Button>
          </Link>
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

          <div className="flex items-center gap-1.5 bg-white dark:bg-card border border-slate-200 dark:border-border rounded-md px-2.5 py-1">
            <span className="text-xs text-slate-500 dark:text-muted-foreground">Tanggal:</span>
            <input
              type="date"
              value={tanggalFilter}
              onChange={(e) => { setTanggalFilter(e.target.value); setPage(1); }}
              className="text-sm text-slate-800 dark:text-foreground bg-transparent focus:outline-none"
            />
            {tanggalFilter && (
              <button
                type="button"
                onClick={() => { setTanggalFilter(''); setPage(1); }}
                className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-foreground ml-1 px-1"
                title="Hapus filter tanggal"
              >
                ✕
              </button>
            )}
          </div>

          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="border border-slate-200 dark:border-border rounded-md px-3 py-2 text-sm text-slate-800 dark:text-foreground bg-white dark:bg-card focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            <option value="">Semua Status</option>
            <option value="Menunggu">Menunggu</option>
            <option value="Dipanggil">Dipanggil</option>
            <option value="Selesai">Selesai</option>
            <option value="Batal">Batal</option>
          </select>

          {(statusFilter || search || tanggalFilter) && (
            <div className="flex items-center gap-1">
              {tanggalFilter && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => { setTanggalFilter(''); setPage(1); }}
                >
                  Semua Tanggal
                </Button>
              )}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => { setTanggalFilter(today); setStatusFilter(''); setSearch(''); setSearchInput(''); setPage(1); }}
              >
                Reset Hari Ini
              </Button>
            </div>
          )}
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300 dark:border dark:border-red-800/50 text-sm rounded-md p-3 mb-4 flex items-center justify-between">
            <span>{error}</span>
            <button type="button" className="text-red-500 underline text-xs" onClick={fetchData}>Coba lagi</button>
          </div>
        )}

        <div className="border border-slate-200 dark:border-border bg-white dark:bg-card rounded-lg overflow-hidden shadow-xs">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-secondary/60 border-b border-slate-200 dark:border-border">
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">No. Antrian</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Nama Pasien</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Dokter</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Tanggal</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Keluhan</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Status</th>
                <th className="text-right px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Pemeriksaan</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="border-b border-slate-100 animate-pulse">
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-16" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-36" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-36" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-24" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-48" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-20" /></td>
                    <td className="px-4 py-3 text-right"><div className="h-8 bg-slate-100 rounded w-20 ml-auto" /></td>
                  </tr>
                ))
              ) : data.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-400 dark:text-muted-foreground">
                    Belum ada antrian dokter pada kriteria ini.{' '}
                    <Link href="/antrian-dokter/tambah" className="text-primary underline">Buat antrian baru</Link>
                  </td>
                </tr>
              ) : (
                data.map((item) => (
                  <tr key={item.id} className="border-b border-slate-100 dark:border-border/40 hover:bg-slate-50 dark:hover:bg-accent/40 dark:hover:bg-accent/40 transition-colors">
                    <td className="px-4 py-3 font-mono font-bold text-sm text-slate-900 dark:text-foreground">{item.no_antrian}</td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900 dark:text-foreground">{item.pasien?.nama ?? `Pasien #${item.pasien_id}`}</div>
                      {item.pasien?.no_rm && <div className="text-xs text-slate-500 font-mono">{item.pasien.no_rm}</div>}
                    </td>
                    <td className="px-4 py-3 text-slate-700 dark:text-foreground">{item.dokter?.nama ?? `Dokter #${item.dokter_id}`}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-muted-foreground text-xs">{formatDate(item.tanggal_kunjungan)}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-muted-foreground text-xs max-w-xs truncate" title={item.keluhan}>
                      {item.keluhan || '-'}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Link href={`/antrian-dokter/${item.id}`}>
                          <Button size="sm" variant="outline" className="gap-1 text-xs">
                            <Eye className="w-3.5 h-3.5" />
                            Periksa
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          onClick={() => setDeleteTarget(item)}
                          aria-label="Batalkan antrian"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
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
        title="Hapus Antrian"
        description={`Batalkan nomor antrian "${deleteTarget?.no_antrian}"?`}
        confirmLabel="Hapus Antrian"
        loading={deleting}
      />
    </AppLayout>
  );
}
