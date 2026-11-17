import { useEffect, useState, useCallback } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Search, Pencil, Trash2 } from 'lucide-react';
import { ConfirmModal } from '@/components/shared/ConfirmModal';
import { Pagination } from '@/components/shared/Pagination';
import type { BreadcrumbItem } from '@/types';

interface Pegawai {
  id: number;
  nip: string;
  nama: string;
  jabatan: 'Admin' | 'Resepsionis' | 'Apoteker' | 'Perawat';
  no_hp: string;
  email: string;
}

interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Master Data', href: '#' },
  { title: 'Pegawai', href: '/pegawai' },
];

const JABATAN_BADGE_STYLE: Record<string, string> = {
  Admin: 'bg-purple-100 text-purple-800',
  Resepsionis: 'bg-blue-100 text-blue-800',
  Apoteker: 'bg-emerald-100 text-emerald-800',
  Perawat: 'bg-amber-100 text-amber-800',
};

export default function PegawaiIndex() {
  const [data, setData] = useState<Pegawai[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ current_page: 1, last_page: 1, per_page: 10, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<Pegawai | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchData = useCallback(() => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams({ page: String(page) });
    if (search) params.set('search', search);

    fetch(`/api/pegawai?${params}`)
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
      .catch(() => setError('Gagal memuat data pegawai'))
      .finally(() => setLoading(false));
  }, [page, search]);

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
      const res = await fetch(`/api/pegawai/${deleteTarget.id}`, {
        method: 'DELETE',
        headers: { 'X-CSRF-TOKEN': csrfToken },
      });
      if (res.ok) {
        setDeleteTarget(null);
        fetchData();
      } else {
        setError('Gagal menghapus pegawai');
        setDeleteTarget(null);
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Manajemen Data Pegawai" />
      <div className="p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-6">
          <div>
            <h1 className="text-xl font-semibold text-slate-900 dark:text-foreground">Data Pegawai Rumah Sakit</h1>
            <p className="text-sm text-slate-500 mt-1">Kelola staf medis, paramedis, apoteker, dan administrasi</p>
          </div>
          <Link href="/pegawai/tambah">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Tambah Pegawai
            </Button>
          </Link>
        </div>

        {/* Search */}
        <div className="mb-4 flex flex-col gap-2 sm:flex-row">
          <form onSubmit={handleSearch} className="flex gap-2 w-full max-w-sm">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-muted-foreground" />
              <Input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Cari NIP, nama, atau email..."
                className="pl-9"
              />
            </div>
            <Button type="submit" variant="outline">Cari</Button>
            {search && (
              <Button
                type="button"
                variant="ghost"
                onClick={() => { setSearch(''); setSearchInput(''); setPage(1); }}
              >
                Reset
              </Button>
            )}
          </form>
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
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">NIP</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Nama Pegawai</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Jabatan</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Email</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">No. HP</th>
                <th className="text-right px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} className="border-b border-slate-100 animate-pulse">
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-24" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-40" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-20" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-36" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-24" /></td>
                    <td className="px-4 py-3 text-right"><div className="h-8 bg-slate-100 rounded w-16 ml-auto" /></td>
                  </tr>
                ))
              ) : data.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-400 dark:text-muted-foreground">
                    Belum ada data pegawai.{' '}
                    <Link href="/pegawai/tambah" className="text-primary underline">Tambah sekarang</Link>
                  </td>
                </tr>
              ) : (
                data.map((item) => (
                  <tr key={item.id} className="border-b border-slate-100 dark:border-border/40 hover:bg-slate-50 dark:hover:bg-accent/40 dark:hover:bg-accent/40 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-slate-700 dark:text-foreground">{item.nip}</td>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-foreground">{item.nama}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${JABATAN_BADGE_STYLE[item.jabatan] ?? 'bg-slate-100 text-slate-700 dark:text-foreground'}`}>
                        {item.jabatan}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-muted-foreground">{item.email}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-muted-foreground">{item.no_hp || '-'}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Link href={`/pegawai/${item.id}/edit`}>
                          <Button variant="ghost" size="sm" aria-label="Edit pegawai">
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          onClick={() => setDeleteTarget(item)}
                          aria-label="Hapus pegawai"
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
        title="Hapus Pegawai"
        description={`Yakin ingin menghapus pegawai "${deleteTarget?.nama}" (${deleteTarget?.nip})?`}
        confirmLabel="Hapus"
        loading={deleting}
      />
    </AppLayout>
  );
}
