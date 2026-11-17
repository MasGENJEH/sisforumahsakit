import { useEffect, useState, useCallback } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Search, Pencil, Trash2 } from 'lucide-react';
import type { BreadcrumbItem } from '@/types';

interface Pasien {
  id: number;
  no_rm: string;
  nik: string;
  nama: string;
  tanggal_lahir: string;
  jenis_kelamin: 'L' | 'P';
  no_hp: string;
  alamat?: string;
}

interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Master Data', href: '#' },
  { title: 'Pasien', href: '/pasien' },
];

function formatDate(dateStr: string): string {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
}

function ConfirmModal({
  open,
  onClose,
  onConfirm,
  name,
  loading,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  name: string;
  loading: boolean;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white dark:bg-card border border-slate-200 dark:border-border rounded-lg shadow-lg p-6 w-full max-w-sm mx-4">
        <h2 className="text-base font-semibold text-slate-900 dark:text-foreground mb-2">Hapus Pasien</h2>
        <p className="text-sm text-slate-600 dark:text-muted-foreground mb-6">
          Yakin ingin menghapus pasien <span className="font-medium text-slate-900 dark:text-foreground">{name}</span>? Tindakan ini tidak dapat dibatalkan.
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose} disabled={loading}>Batal</Button>
          <Button variant="destructive" onClick={onConfirm} disabled={loading}>
            {loading ? 'Menghapus...' : 'Hapus'}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function PasienIndex() {
  const [data, setData] = useState<Pasien[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ current_page: 1, last_page: 1, per_page: 10, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<Pasien | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchData = useCallback(() => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams({ page: String(page) });
    if (search) params.set('nama', search);
    fetch(`/api/pasien?${params}`)
      .then(r => r.json())
      .then(json => {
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
      .catch(() => setError('Gagal memuat data'))
      .finally(() => setLoading(false));
  }, [page, search]);

  useEffect(() => { fetchData(); }, [fetchData]);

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
      const res = await fetch(`/api/pasien/${deleteTarget.id}`, {
        method: 'DELETE',
        headers: { 'X-CSRF-TOKEN': csrfToken },
      });
      if (res.ok) {
        setDeleteTarget(null);
        fetchData();
      } else {
        setError('Gagal menghapus data');
        setDeleteTarget(null);
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Manajemen Pasien" />
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-xl font-semibold text-slate-900 dark:text-foreground">Manajemen Pasien</h1>
            <p className="text-sm text-slate-500 mt-1">Kelola data pasien rumah sakit</p>
          </div>
          <Link href="/pasien/tambah">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Tambah Pasien
            </Button>
          </Link>
        </div>

        {/* Search */}
        <form onSubmit={handleSearch} className="flex gap-2 mb-4">
          <Input
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
            placeholder="Cari nama pasien..."
            className="max-w-xs"
          />
          <Button type="submit" variant="outline">
            <Search className="w-4 h-4 mr-1" /> Cari
          </Button>
        </form>

        {/* Error */}
        {error && (
          <div className="bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300 dark:border dark:border-red-800/50 text-sm rounded-md p-3 mb-4 flex items-center justify-between">
            <span>{error}</span>
            <button className="text-red-500 underline text-xs" onClick={fetchData}>Coba lagi</button>
          </div>
        )}

        {/* Table */}
        <div className="border border-slate-200 dark:border-border bg-white dark:bg-card rounded-lg overflow-hidden shadow-xs">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-secondary/60 border-b border-slate-200 dark:border-border">
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">No. RM</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">NIK</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Nama</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Tanggal Lahir</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Jenis Kelamin</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">No. HP</th>
                <th className="text-right px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="border-b border-slate-100 dark:border-border/40">
                    {Array.from({ length: 7 }).map((_, j) => (
                      <td key={j} className="px-4 py-3">
                        <div className="h-4 bg-slate-100 dark:bg-muted/70 rounded animate-pulse" style={{ width: j === 2 ? '70%' : '55%' }} />
                      </td>
                    ))}
                  </tr>
                ))
              ) : data.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-400 dark:text-muted-foreground">
                    Belum ada data pasien.{' '}
                    <Link href="/pasien/tambah" className="text-primary underline">Tambah sekarang</Link>
                  </td>
                </tr>
              ) : (
                data.map(p => (
                  <tr key={p.id} className="border-b border-slate-100 dark:border-border/40 hover:bg-slate-50 dark:hover:bg-accent/40 dark:hover:bg-accent/40 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs">{p.no_rm}</td>
                    <td className="px-4 py-3">{p.nik}</td>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-foreground">{p.nama}</td>
                    <td className="px-4 py-3">{formatDate(p.tanggal_lahir)}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${p.jenis_kelamin === 'L' ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300' : 'bg-pink-50 text-pink-700 dark:bg-pink-950/50 dark:text-pink-300'}`}>
                        {p.jenis_kelamin === 'L' ? 'Laki-laki' : 'Perempuan'}
                      </span>
                    </td>
                    <td className="px-4 py-3">{p.no_hp || '-'}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Link href={`/pasien/${p.id}/edit`}>
                          <Button variant="ghost" size="sm">
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          onClick={() => setDeleteTarget(p)}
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

        {/* Pagination */}
        {!loading && meta.last_page > 1 && (
          <div className="flex items-center justify-between mt-4 text-sm text-slate-600 dark:text-muted-foreground">
            <span>Halaman {meta.current_page} dari {meta.last_page} (Total: {meta.total})</span>
            <div className="flex gap-1">
              <Button
                variant="outline"
                size="sm"
                disabled={meta.current_page <= 1}
                onClick={() => setPage(p => p - 1)}
              >
                Sebelumnya
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={meta.current_page >= meta.last_page}
                onClick={() => setPage(p => p + 1)}
              >
                Berikutnya
              </Button>
            </div>
          </div>
        )}
      </div>

      <ConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        name={deleteTarget?.nama ?? ''}
        loading={deleting}
      />
    </AppLayout>
  );
}
