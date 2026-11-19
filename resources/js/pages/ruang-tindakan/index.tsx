import { useEffect, useState, useCallback } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Plus, Pencil, Activity, Trash2 } from 'lucide-react';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { ConfirmModal } from '@/components/shared/ConfirmModal';
import { Pagination } from '@/components/shared/Pagination';
import type { BreadcrumbItem } from '@/types';

interface RuangTindakan {
  id: number;
  kode_ruang: string;
  nama_ruangan: string;
  jenis_tindakan: string;
  status: 'Tersedia' | 'Digunakan' | 'Pemeliharaan';
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Tindakan Medis', href: '#' },
  { title: 'Ruang Tindakan', href: '/ruang-tindakan' },
];

export default function RuangTindakanIndex() {
  const [data, setData] = useState<RuangTindakan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<RuangTindakan | null>(null);
  const [deleting, setDeleting] = useState(false);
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
    const params = new URLSearchParams({ page: String(page) });
    fetch(`/api/ruang-tindakan?${params}`)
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
      .catch(() => setError('Gagal memuat data ruang tindakan'))
      .finally(() => setLoading(false));
  }, [page]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const csrfToken = (document.querySelector('meta[name=csrf-token]') as HTMLMetaElement)?.content ?? '';
    try {
      const res = await fetch(`/api/ruang-tindakan/${deleteTarget.id}`, {
        method: 'DELETE',
        headers: { 'X-CSRF-TOKEN': csrfToken },
      });
      if (res.ok) {
        setDeleteTarget(null);
        fetchData();
      } else {
        setError('Gagal menghapus ruang tindakan');
        setDeleteTarget(null);
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Ruang Tindakan Medis" />
      <div className="p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-6">
          <div>
            <h1 className="text-xl font-semibold text-slate-900 dark:text-foreground">Ruang Tindakan Medis</h1>
            <p className="text-sm text-slate-500 mt-1">
              Ketersediaan ruang operasi kecil, gawat darurat, dan prosedur medis
            </p>
          </div>
          <Link href="/ruang-tindakan/tambah">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Tambah Ruang Tindakan
            </Button>
          </Link>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300 dark:border dark:border-red-800/50 text-sm rounded-md p-3 mb-6 flex items-center justify-between">
            <span>{error}</span>
            <button type="button" className="text-red-500 underline text-xs" onClick={fetchData}>Coba lagi</button>
          </div>
        )}

        {/* Card Grid View (PRD Section 5.10) */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-36 bg-white border border-slate-200 rounded-lg p-5 animate-pulse" />
            ))}
          </div>
        ) : data.length === 0 ? (
          <div className="p-12 text-center bg-white border border-slate-200 rounded-lg">
            <Activity className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-600 dark:text-muted-foreground text-sm font-medium mb-1">Belum ada ruang tindakan terdaftar</p>
            <p className="text-slate-400 dark:text-muted-foreground text-xs mb-4">Tambahkan ruangan baru untuk memulai pencatatan tindakan medis</p>
            <Link href="/ruang-tindakan/tambah">
              <Button size="sm">Tambah Ruang Pertama</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {data.map((item) => (
              <div
                key={item.id}
                className="bg-white dark:bg-card border border-slate-200 dark:border-border rounded-lg shadow-xs p-5 hover:border-slate-300 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <span className="text-xs font-mono text-slate-500 font-semibold block">
                        {item.kode_ruang}
                      </span>
                      <h3 className="font-semibold text-slate-900 dark:text-foreground text-base">
                        {item.nama_ruangan}
                      </h3>
                    </div>
                    <StatusBadge status={item.status} />
                  </div>
                  <p className="text-xs text-slate-600 dark:text-muted-foreground mt-2">
                    <span className="text-slate-400 dark:text-muted-foreground">Prosedur:</span> {item.jenis_tindakan}
                  </p>
                </div>

                <div className="flex items-center justify-end gap-1 pt-4 mt-3 border-t border-slate-100">
                  <Link href={`/ruang-tindakan/${item.id}/edit`}>
                    <Button variant="ghost" size="sm" className="h-8 gap-1 text-xs">
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
                    onClick={() => setDeleteTarget(item)}
                    aria-label="Hapus ruangan"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && meta.last_page > 1 && (
          <div className="mt-4 flex items-center justify-between">
            <Pagination meta={meta} onPageChange={(p) => setPage(p)} />
          </div>
        )}
      </div>

      <ConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Hapus Ruang Tindakan"
        description={`Yakin ingin menghapus ruang "${deleteTarget?.nama_ruangan}" (${deleteTarget?.kode_ruang})?`}
        confirmLabel="Hapus Ruangan"
        loading={deleting}
      />
    </AppLayout>
  );
}
