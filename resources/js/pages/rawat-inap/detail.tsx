import { useEffect, useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, Info, CheckCircle2 } from 'lucide-react';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatDateTime } from '@/lib/utils';
import type { BreadcrumbItem } from '@/types';

interface RawatInapDetail {
  id: number;
  pasien_id: number;
  ruang_rawat_inap_id: number;
  dokter_pj_id: number;
  tgl_masuk: string;
  tgl_keluar?: string | null;
  status: 'Dirawat' | 'Selesai' | 'Pulang' | 'Rujuk';
  pasien?: {
    nama: string;
    no_rm: string;
    nik?: string;
    alamat?: string;
  };
  ruang_rawat_inap?: {
    nama_ruangan: string;
    kelas: string;
    kode_ruang: string;
    tarif_per_hari?: number;
  };
  dokter_pj?: {
    nama: string;
    sip?: string;
  };
}

interface Props {
  id: number | string;
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Rawat Inap', href: '#' },
  { title: 'Pendaftaran Rawat Inap', href: '/rawat-inap' },
  { title: 'Rincian Admisi', href: '#' },
];

export default function RawatInapDetailView({ id }: Props) {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<RawatInapDetail | null>(null);
  const [status, setStatus] = useState<string>('Dirawat');
  const [submitting, setSubmitting] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/pendaftaran-rawat-inap/${id}`)
      .then((r) => r.json())
      .then((res) => {
        const item: RawatInapDetail = res.data ?? res;
        setData(item);
        if (item.status) setStatus(item.status);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const handleUpdateStatus = async () => {
    setSubmitting(true);
    setNotification(null);
    const csrfToken = (document.querySelector('meta[name=csrf-token]') as HTMLMetaElement)?.content ?? '';
    try {
      const res = await fetch(`/api/pendaftaran-rawat-inap/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': csrfToken,
          'Accept': 'application/json',
        },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setNotification('Status admisi berhasil diperbarui.');
      } else {
        setNotification('Catatan: Controller backend sedang dalam penyelesaian.');
      }
    } catch {
      setNotification('Gagal terhubung ke API backend.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title={`Rincian Admisi Rawat Inap #${id}`} />
      <div className="p-6 max-w-2xl">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/rawat-inap">
            <Button variant="ghost" size="sm" aria-label="Kembali ke pendaftaran rawat inap">
              <ChevronLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-semibold text-slate-900 dark:text-foreground">
              Admisi Pasien #{id}
            </h1>
            <StatusBadge status={status} />
          </div>
        </div>

        <div className="bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded-md p-3 mb-6 flex items-start gap-2">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
          <span>Halaman ini menampilkan rincian admisi dan kamar rawat inap pasien.</span>
        </div>

        {notification && (
          <div className="bg-teal-50 border border-teal-200 text-teal-800 text-sm rounded-md p-3 mb-6 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-teal-600" />
            <span>{notification}</span>
          </div>
        )}

        <div className="bg-white dark:bg-card border border-slate-200 dark:border-border rounded-lg shadow-xs p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-slate-100 text-sm">
            <div>
              <span className="text-xs text-slate-500 block">Pasien:</span>
              <p className="font-semibold text-slate-900 dark:text-foreground">{data?.pasien?.nama ?? `Pasien #${data?.pasien_id ?? id}`}</p>
              {data?.pasien?.no_rm && <p className="text-xs text-slate-500 font-mono">No. RM: {data.pasien.no_rm}</p>}
            </div>

            <div>
              <span className="text-xs text-slate-500 block">Kamar Perawatan:</span>
              <p className="font-semibold text-slate-900 dark:text-foreground">{data?.ruang_rawat_inap?.nama_ruangan ?? '-'}</p>
              <p className="text-xs text-slate-500 dark:text-muted-foreground">{data?.ruang_rawat_inap?.kelas ?? '-'}</p>
            </div>

            <div>
              <span className="text-xs text-slate-500 block">Dokter PJ (DPJP):</span>
              <p className="font-semibold text-slate-900 dark:text-foreground">{data?.dokter_pj?.nama ?? '-'}</p>
            </div>

            <div>
              <span className="text-xs text-slate-500 block">Tanggal Masuk:</span>
              <p className="text-slate-800 font-mono text-xs">{data?.tgl_masuk ? formatDateTime(data.tgl_masuk) : '-'}</p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Perbarui Status Perawatan
            </label>
            <div className="flex gap-2">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="flex-1 border border-slate-200 dark:border-border dark:bg-card dark:text-foreground rounded-md px-3 py-2 text-sm text-slate-900 dark:text-foreground bg-white dark:bg-card dark:border-border focus:outline-none focus:ring-2 focus:ring-primary/30"
              >
                <option value="Dirawat">Dirawat</option>
                <option value="Selesai">Selesai</option>
                <option value="Pulang">Pulang</option>
                <option value="Rujuk">Rujuk</option>
              </select>
              <Button onClick={handleUpdateStatus} disabled={submitting}>
                {submitting ? 'Menyimpan...' : 'Update Status'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
