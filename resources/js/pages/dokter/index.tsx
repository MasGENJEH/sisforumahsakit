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

interface JadwalItem {
  hari: string;
  jam_mulai: string;
  jam_selesai: string;
}

interface Dokter {
  id: number;
  sip: string;
  nama: string;
  no_hp: string;
  spesialisasi_id: number;
  spesialisasi?: {
    id: number;
    nama_spesialisasi: string;
    gelar?: string | null;
  };
  jadwal_praktik?: JadwalItem[] | string;
}

interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Master Data', href: '#' },
  { title: 'Dokter', href: '/dokter' },
];

export default function DokterIndex() {
  const [data, setData] = useState<Dokter[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ current_page: 1, last_page: 1, per_page: 10, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<Dokter | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchData = useCallback(() => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams({ page: String(page) });
    if (search) params.set('search', search);

    fetch(`/api/dokter?${params}`)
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
      .catch(() => setError('Gagal memuat data dokter'))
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
      const res = await fetch(`/api/dokter/${deleteTarget.id}`, {
        method: 'DELETE',
        headers: { 'X-CSRF-TOKEN': csrfToken },
      });
      if (res.ok) {
        setDeleteTarget(null);
        fetchData();
      } else {
        setError('Gagal menghapus dokter');
        setDeleteTarget(null);
      }
    } finally {
      setDeleting(false);
    }
  };

  const formatJadwal = (jadwal?: JadwalItem[] | string) => {
    if (!jadwal) return '-';
    let parsed: JadwalItem[] = [];
    if (typeof jadwal === 'string') {
      try {
        parsed = JSON.parse(jadwal);
      } catch {
        return jadwal;
      }
    } else if (Array.isArray(jadwal)) {
      parsed = jadwal;
    }
    if (!parsed.length) return '-';
    return parsed.map((j) => `${j.hari} (${j.jam_mulai}-${j.jam_selesai})`).join(', ');
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Manajemen Data Dokter" />
      <div className="p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-6">
          <div>
            <h1 className="text-xl font-semibold text-slate-900 dark:text-foreground">Data Dokter</h1>
            <p className="text-sm text-slate-500 mt-1">Daftar dokter praktek dan jadwal pelayanan</p>
          </div>
          <Link href="/dokter/tambah">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Tambah Dokter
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
                placeholder="Cari nama atau SIP..."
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
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">SIP</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Nama Dokter</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Spesialisasi</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">No. HP</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Jadwal Praktik</th>
                <th className="text-right px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} className="border-b border-slate-100 animate-pulse">
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-24" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-40" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-28" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-24" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-48" /></td>
                    <td className="px-4 py-3 text-right"><div className="h-8 bg-slate-100 rounded w-16 ml-auto" /></td>
                  </tr>
                ))
              ) : data.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-400 dark:text-muted-foreground">
                    Belum ada data dokter.{' '}
                    <Link href="/dokter/tambah" className="text-primary underline">Tambah sekarang</Link>
                  </td>
                </tr>
              ) : (
                data.map((item) => (
                  <tr key={item.id} className="border-b border-slate-100 dark:border-border/40 hover:bg-slate-50 dark:hover:bg-accent/40 dark:hover:bg-accent/40 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-slate-700 dark:text-foreground">{item.sip}</td>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-foreground">{item.nama}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-muted-foreground">
                      {item.spesialisasi?.nama_spesialisasi ?? '-'}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-muted-foreground">{item.no_hp || '-'}</td>
                    <td className="px-4 py-3 text-xs text-slate-600 dark:text-muted-foreground max-w-xs truncate" title={formatJadwal(item.jadwal_praktik)}>
                      {formatJadwal(item.jadwal_praktik)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Link href={`/dokter/${item.id}/edit`}>
                          <Button variant="ghost" size="sm" aria-label="Edit dokter">
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          onClick={() => setDeleteTarget(item)}
                          aria-label="Hapus dokter"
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
        title="Hapus Dokter"
        description={`Yakin ingin menghapus dokter "${deleteTarget?.nama}"?`}
        confirmLabel="Hapus"
        loading={deleting}
      />
    </AppLayout>
  );
}
