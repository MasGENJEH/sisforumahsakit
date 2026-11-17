import { useEffect, useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, FileText, Pill } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import type { BreadcrumbItem } from '@/types';

interface ResepDetailItem {
  id: number;
  resep_id: number;
  obat_id: number;
  jumlah: number;
  aturan_pakai: string;
  obat?: {
    kode_obat: string;
    nama_obat: string;
    kategori: string;
  };
}

interface ResepObat {
  id: number;
  antrian_dokter_id: number;
  catatan_dokter?: string | null;
  created_at: string;
  antrian_dokter?: {
    no_antrian: string;
    diagnosa?: string | null;
    pasien?: {
      nama: string;
      no_rm: string;
      nik: string;
    };
    dokter?: {
      nama: string;
      sip: string;
    };
  };
}

interface Props {
  id: number | string;
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Rawat Jalan', href: '#' },
  { title: 'Resep Obat', href: '/resep-obat' },
  { title: 'Rincian Resep', href: '#' },
];

export default function ResepObatDetail({ id }: Props) {
  const [loading, setLoading] = useState(true);
  const [resep, setResep] = useState<ResepObat | null>(null);
  const [details, setDetails] = useState<ResepDetailItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/resep-obat/${id}`)
      .then((r) => r.json())
      .then(async (res) => {
        const item: ResepObat = res.data ?? res;
        setResep(item);

        // Fetch detail items
        const detRes = await fetch(`/api/resep-detail?resep_id=${item.id}`);
        const detJson = await detRes.json();
        setDetails(detJson.data ?? detJson);
      })
      .catch(() => setError('Gagal memuat rincian resep'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <AppLayout breadcrumbs={breadcrumbs}>
        <Head title="Rincian Resep Obat" />
        <div className="p-6 max-w-3xl">
          <div className="h-8 w-44 bg-slate-200 rounded animate-pulse mb-6" />
          <div className="h-64 bg-white border border-slate-200 rounded-lg animate-pulse" />
        </div>
      </AppLayout>
    );
  }

  if (error || !resep) {
    return (
      <AppLayout breadcrumbs={breadcrumbs}>
        <Head title="Resep Tidak Ditemukan" />
        <div className="p-6 text-center py-16">
          <p className="text-slate-600 dark:text-muted-foreground mb-4">{error ?? 'Data resep tidak ditemukan'}</p>
          <Link href="/resep-obat">
            <Button variant="outline">Kembali ke Daftar Resep</Button>
          </Link>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title={`Resep RSP-${String(resep.id).padStart(4, '0')}`} />
      <div className="p-6 max-w-3xl">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/resep-obat">
            <Button variant="ghost" size="sm" aria-label="Kembali ke arsip resep">
              <ChevronLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-xl font-semibold text-slate-900 dark:text-foreground">
              Lembar Resep Dokter: RSP-{String(resep.id).padStart(4, '0')}
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Diterbitkan pada {formatDate(resep.created_at)}
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-card border border-slate-200 dark:border-border rounded-lg shadow-xs overflow-hidden space-y-6 p-6">
          {/* Metadata Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-6 border-b border-slate-100 text-sm">
            <div>
              <span className="text-xs text-slate-500 block">Nama Pasien:</span>
              <p className="font-semibold text-slate-900 dark:text-foreground">{resep.antrian_dokter?.pasien?.nama ?? '-'}</p>
              <p className="text-xs text-slate-500 font-mono">No. RM: {resep.antrian_dokter?.pasien?.no_rm ?? '-'}</p>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">Dokter Penulis:</span>
              <p className="font-semibold text-slate-900 dark:text-foreground">{resep.antrian_dokter?.dokter?.nama ?? '-'}</p>
              <p className="text-xs text-slate-500 dark:text-muted-foreground">SIP: {resep.antrian_dokter?.dokter?.sip ?? '-'}</p>
            </div>
          </div>

          {/* Catatan Dokter */}
          {resep.catatan_dokter && (
            <div>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                Catatan Dokter:
              </span>
              <div className="bg-slate-50 p-3 rounded-md border border-slate-200 text-sm text-slate-800 dark:text-foreground">
                {resep.catatan_dokter}
              </div>
            </div>
          )}

          {/* Tabel Obat */}
          <div>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-3">
              Daftar Terapi Obat:
            </span>
            <div className="border border-slate-200 dark:border-border bg-white dark:bg-card rounded-md overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 dark:bg-secondary/60 border-b border-slate-200 dark:border-border text-xs font-medium text-slate-600 dark:text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 text-left">Kode</th>
                    <th className="px-4 py-3 text-left">Nama Obat</th>
                    <th className="px-4 py-3 text-center">Jumlah</th>
                    <th className="px-4 py-3 text-left">Aturan Pakai</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {details.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-8 text-center text-slate-400 dark:text-muted-foreground">
                        Tidak ada item obat tercatat pada resep ini.
                      </td>
                    </tr>
                  ) : (
                    details.map((d) => (
                      <tr key={d.id} className="hover:bg-slate-50 dark:hover:bg-accent/40">
                        <td className="px-4 py-3 font-mono text-xs text-slate-600 dark:text-muted-foreground">
                          {d.obat?.kode_obat ?? '-'}
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-900 dark:text-foreground">
                          {d.obat?.nama_obat ?? `Obat #${d.obat_id}`}
                        </td>
                        <td className="px-4 py-3 text-center font-bold text-slate-800 dark:text-foreground">
                          {d.jumlah}
                        </td>
                        <td className="px-4 py-3 text-slate-700 text-xs">
                          {d.aturan_pakai}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
