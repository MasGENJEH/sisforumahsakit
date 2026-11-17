import { useEffect, useState, useCallback } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Search, Pencil, Trash2, AlertCircle } from 'lucide-react';
import { ConfirmModal } from '@/components/shared/ConfirmModal';
import { Pagination } from '@/components/shared/Pagination';
import { formatRupiah } from '@/lib/utils';
import type { BreadcrumbItem } from '@/types';

export const KATEGORI_OBAT = [
  'tablet',
  'sirup',
  'puyer',
  'kapsul',
  'kaplet',
  'salep',
  'injeksi',
  'tetes',
  'inhaler',
  'supositoria',
  'lainnya',
] as const;

interface Obat {
  id: number;
  kode_obat: string;
  nama_obat: string;
  kategori: string;
  stok: number;
  harga: number | string;
}

interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Apotek & Farmasi', href: '#' },
  { title: 'Katalog Obat', href: '/obat' },
];

export default function ObatIndex() {
  const [data, setData] = useState<Obat[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ current_page: 1, last_page: 1, per_page: 20, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [kategoriFilter, setKategoriFilter] = useState('');
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<Obat | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchData = useCallback(() => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams({ page: String(page) });
    if (search) params.set('search', search);
    if (kategoriFilter) params.set('kategori', kategoriFilter);

    fetch(`/api/obat?${params}`)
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
      .catch(() => setError('Gagal memuat katalog obat'))
      .finally(() => setLoading(false));
  }, [page, search, kategoriFilter]);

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
      const res = await fetch(`/api/obat/${deleteTarget.id}`, {
        method: 'DELETE',
        headers: { 'X-CSRF-TOKEN': csrfToken },
      });
      if (res.ok) {
        setDeleteTarget(null);
        fetchData();
      } else {
        setError('Gagal menghapus obat');
        setDeleteTarget(null);
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Katalog & Stok Obat" />
      <div className="p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-6">
          <div>
            <h1 className="text-xl font-semibold text-slate-900 dark:text-foreground">Katalog & Stok Obat</h1>
            <p className="text-sm text-slate-500 mt-1">Inventaris farmasi, stok opname, dan tarif obat</p>
          </div>
          <Link href="/obat/tambah">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Tambah Obat
            </Button>
          </Link>
        </div>

        {/* Filter and Search */}
        <div className="mb-4 flex flex-col gap-2 sm:flex-row">
          <form onSubmit={handleSearch} className="flex gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-muted-foreground" />
              <Input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Cari kode atau nama obat..."
                className="pl-9"
              />
            </div>
            <Button type="submit" variant="outline">Cari</Button>
          </form>

          <select
            value={kategoriFilter}
            onChange={(e) => { setKategoriFilter(e.target.value); setPage(1); }}
            className="border border-slate-200 rounded-md px-3 py-2 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            <option value="">Semua Kategori</option>
            {KATEGORI_OBAT.map((kat) => (
              <option key={kat} value={kat}>
                {kat.charAt(0).toUpperCase() + kat.slice(1)}
              </option>
            ))}
          </select>

          {(search || kategoriFilter) && (
            <Button
              type="button"
              variant="ghost"
              onClick={() => { setSearch(''); setSearchInput(''); setKategoriFilter(''); setPage(1); }}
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
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Kode</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Nama Obat</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Kategori</th>
                <th className="text-right px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Stok</th>
                <th className="text-right px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Harga Satuan</th>
                <th className="text-right px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="border-b border-slate-100 animate-pulse">
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-20" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-48" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-20" /></td>
                    <td className="px-4 py-3 text-right"><div className="h-4 bg-slate-100 rounded w-12 ml-auto" /></td>
                    <td className="px-4 py-3 text-right"><div className="h-4 bg-slate-100 rounded w-24 ml-auto" /></td>
                    <td className="px-4 py-3 text-right"><div className="h-8 bg-slate-100 rounded w-16 ml-auto" /></td>
                  </tr>
                ))
              ) : data.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-400 dark:text-muted-foreground">
                    Belum ada data obat.{' '}
                    <Link href="/obat/tambah" className="text-primary underline">Tambah obat pertama</Link>
                  </td>
                </tr>
              ) : (
                data.map((item) => {
                  const isLowStock = item.stok <= 10;
                  return (
                    <tr key={item.id} className="border-b border-slate-100 dark:border-border/40 hover:bg-slate-50 dark:hover:bg-accent/40 dark:hover:bg-accent/40 transition-colors">
                      <td className="px-4 py-3 font-mono text-xs text-slate-700 dark:text-foreground">{item.kode_obat}</td>
                      <td className="px-4 py-3 font-medium text-slate-900 dark:text-foreground">{item.nama_obat}</td>
                      <td className="px-4 py-3 text-slate-600 dark:text-muted-foreground capitalize">{item.kategori}</td>
                      <td className="px-4 py-3 text-right">
                        <span className={`inline-flex items-center gap-1 font-semibold ${isLowStock ? 'text-red-600 bg-red-50 px-2 py-0.5 rounded text-xs' : 'text-slate-800 dark:text-foreground'}`}>
                          {isLowStock && <AlertCircle className="w-3.5 h-3.5" />}
                          {item.stok}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-medium text-slate-800 dark:text-foreground">
                        {formatRupiah(Number(item.harga))}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Link href={`/obat/${item.id}/edit`}>
                            <Button variant="ghost" size="sm" aria-label="Edit obat">
                              <Pencil className="w-3.5 h-3.5" />
                            </Button>
                          </Link>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            onClick={() => setDeleteTarget(item)}
                            aria-label="Hapus obat"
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
          <div className="mt-4">
            <Pagination meta={meta} onPageChange={(p) => setPage(p)} />
          </div>
        )}
      </div>

      <ConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Hapus Obat"
        description={`Yakin ingin menghapus obat "${deleteTarget?.nama_obat}" (${deleteTarget?.kode_obat})?`}
        confirmLabel="Hapus"
        loading={deleting}
      />
    </AppLayout>
  );
}
