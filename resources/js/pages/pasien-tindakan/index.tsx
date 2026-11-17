import { useEffect, useState, useCallback } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Plus, Trash2 } from 'lucide-react';
import { Pagination } from '@/components/shared/Pagination';
import { ConfirmModal } from '@/components/shared/ConfirmModal';
import { formatDateTime } from '@/lib/utils';
import type { BreadcrumbItem } from '@/types';

interface PasienTindakan {
  id: number;
  antrian_dokter_id: number;
  ruang_tindakan_id: number;
  dokter_id: number;
  catatan_tindakan: string;
  waktu_tindakan: string;
  antrian_dokter?: {
    no_antrian: string;
    pasien?: {
      nama: string;
      no_rm: string;
    };
  };
  ruang_tindakan?: {
    nama_ruangan: string;
    kode_ruang: string;
  };
  dokter?: {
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
  { title: 'Tindakan Medis', href: '#' },
  { title: 'Pasien Tindakan', href: '/pasien-tindakan' },
];

export default function PasienTindakanIndex() {
  const [data, setData] = useState<PasienTindakan[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ current_page: 1, last_page: 1, per_page: 10, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<PasienTindakan | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchData = useCallback(() => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams({ page: String(page) });

    fetch(`/api/pasien-tindakan?${params}`)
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
      .catch(() => setError('Gagal memuat log tindakan pasien'))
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
      const res = await fetch(`/api/pasien-tindakan/${deleteTarget.id}`, {
        method: 'DELETE',
        headers: { 'X-CSRF-TOKEN': csrfToken },
      });
      if (res.ok) {
        setDeleteTarget(null);
        fetchData();
      } else {
        setError('Gagal menghapus log tindakan');
        setDeleteTarget(null);
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Log Tindakan Medis Pasien" />
      <div className="p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-6">
          <div>
            <h1 className="text-xl font-semibold text-slate-900 dark:text-foreground">Log Tindakan Medis Pasien</h1>
            <p className="text-sm text-slate-500 mt-1">
              Catatan prosedur bedah, intervensi medis, dan penggunaan ruang tindakan
            </p>
          </div>
          <Link href="/pasien-tindakan/tambah">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Catat Tindakan Baru
            </Button>
          </Link>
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
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Nama Pasien</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Ruangan</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Dokter Operator</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Catatan Tindakan</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Waktu Pelaksanaan</th>
                <th className="text-right px-4 py-3 font-medium text-slate-600 dark:text-muted-foreground">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} className="border-b border-slate-100 animate-pulse">
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-36" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-28" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-32" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-48" /></td>
                    <td className="px-4 py-3"><div className="h-4 bg-slate-100 rounded w-28" /></td>
                    <td className="px-4 py-3 text-right"><div className="h-8 bg-slate-100 rounded w-16 ml-auto" /></td>
                  </tr>
                ))
              ) : data.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-400 dark:text-muted-foreground">
                    Belum ada log tindakan medis tercatat.{' '}
                    <Link href="/pasien-tindakan/tambah" className="text-primary underline">Catat tindakan baru</Link>
                  </td>
                </tr>
              ) : (
                data.map((item) => (
                  <tr key={item.id} className="border-b border-slate-100 dark:border-border/40 hover:bg-slate-50 dark:hover:bg-accent/40 dark:hover:bg-accent/40 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900 dark:text-foreground">
                        {item.antrian_dokter?.pasien?.nama ?? `Antrian #${item.antrian_dokter_id}`}
                      </div>
                      {item.antrian_dokter?.pasien?.no_rm && (
                        <div className="text-xs font-mono text-slate-500 dark:text-muted-foreground">
                          {item.antrian_dokter.pasien.no_rm}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-700 dark:text-foreground">
                      {item.ruang_tindakan?.nama_ruangan ?? `Ruang #${item.ruang_tindakan_id}`}
                    </td>
                    <td className="px-4 py-3 text-slate-700 dark:text-foreground">
                      {item.dokter?.nama ?? `Dokter #${item.dokter_id}`}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-muted-foreground text-xs max-w-xs truncate" title={item.catatan_tindakan}>
                      {item.catatan_tindakan}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-muted-foreground text-xs font-mono">
                      {formatDateTime(item.waktu_tindakan)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        onClick={() => setDeleteTarget(item)}
                        aria-label="Hapus log tindakan"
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
        title="Hapus Log Tindakan"
        description="Yakin ingin menghapus catatan tindakan medis ini?"
        confirmLabel="Hapus"
        loading={deleting}
      />
    </AppLayout>
  );
}
