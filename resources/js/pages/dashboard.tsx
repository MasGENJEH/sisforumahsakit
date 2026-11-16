import { useEffect, useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import {
  ClipboardList,
  Pill,
  Activity,
  Bed,
  ArrowRight,
  UserCheck,
  Calendar,
  AlertCircle,
} from 'lucide-react';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatDate } from '@/lib/utils';
import type { BreadcrumbItem } from '@/types';

interface AntrianItem {
  id: number;
  no_antrian: string;
  tanggal_kunjungan: string;
  status: string;
  pasien?: {
    nama: string;
    no_rm: string;
  };
  dokter?: {
    nama: string;
  };
}

interface RuangTindakanItem {
  id: number;
  kode_ruang: string;
  nama_ruangan: string;
  jenis_tindakan: string;
  status: string;
}

const breadcrumbs: BreadcrumbItem[] = [
  {
    title: 'Dashboard',
    href: '/dashboard',
  },
];

export default function Dashboard() {
  const today = new Date().toISOString().split('T')[0];

  const [loading, setLoading] = useState(true);
  const [antrianDokterCount, setAntrianDokterCount] = useState<number | null>(null);
  const [antrianApotekCount, setAntrianApotekCount] = useState<number | null>(null);
  const [ruangTindakanTersedia, setRuangTindakanTersedia] = useState<number | null>(null);
  const [bedTersedia, setBedTersedia] = useState<number | null>(null);

  const [recentAntrian, setRecentAntrian] = useState<AntrianItem[]>([]);
  const [ruangTindakanList, setRuangTindakanList] = useState<RuangTindakanItem[]>([]);

  useEffect(() => {
    setLoading(true);

    const p1 = fetch(`/api/antrian-dokter?tanggal_kunjungan=${today}`)
      .then((r) => r.json())
      .then((json) => {
        const list: AntrianItem[] = json.data ?? [];
        setRecentAntrian(list.slice(0, 8));
        const active = list.filter((a) => a.status === 'Menunggu' || a.status === 'Dipanggil');
        setAntrianDokterCount(active.length);
      })
      .catch(() => setAntrianDokterCount(null));

    const p2 = fetch('/api/antrian-apotek')
      .then((r) => r.json())
      .then((json) => {
        const list = json.data ?? [];
        const active = list.filter((a: any) => a.status !== 'Selesai');
        setAntrianApotekCount(active.length);
      })
      .catch(() => setAntrianApotekCount(null));

    const p3 = fetch('/api/ruang-tindakan')
      .then((r) => r.json())
      .then((json) => {
        const list: RuangTindakanItem[] = json.data ?? [];
        setRuangTindakanList(list);
        const available = list.filter((r) => r.status === 'Tersedia');
        setRuangTindakanTersedia(available.length);
      })
      .catch(() => setRuangTindakanTersedia(null));

    const p4 = fetch('/api/ruang-rawat-inap')
      .then((r) => r.json())
      .then((json) => {
        const list = json.data ?? [];
        const emptyBeds = list.reduce(
          (acc: number, r: any) => acc + Math.max(0, Number(r.kapasitas) - Number(r.terisi)),
          0
        );
        setBedTersedia(emptyBeds);
      })
      .catch(() => setBedTersedia(null));

    Promise.all([p1, p2, p3, p4]).finally(() => setLoading(false));
  }, [today]);

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Pusat Operasional Rumah Sakit" />
      <div className="p-6 space-y-6">
        {/* Welcome Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-200">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Pusat Kendali Operasional SIRS
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Ringkasan pelayanan poliklinik, antrian farmasi, dan kapasitas fasilitas rawat inap
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600 bg-slate-100 px-3 py-1.5 rounded-md border border-slate-200">
            <Calendar className="w-4 h-4 text-slate-500" />
            <span>Hari ini: {formatDate(today)}</span>
          </div>
        </div>

        {/* Row 1: Clinical Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Antrian Dokter Aktif */}
          <div className="bg-white border border-slate-200 rounded-lg p-5">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Antrian Dokter Aktif</span>
              <ClipboardList className="w-5 h-5 text-teal-700" />
            </div>
            <div className="text-3xl font-bold text-slate-900">
              {loading ? (
                <div className="h-8 w-16 bg-slate-100 rounded animate-pulse" />
              ) : antrianDokterCount !== null ? (
                antrianDokterCount
              ) : (
                '--'
              )}
            </div>
            <p className="text-xs text-slate-500 mt-1">Pasien menunggu dan dipanggil hari ini</p>
          </div>

          {/* Card 2: Antrian Apotek Aktif */}
          <div className="bg-white border border-slate-200 rounded-lg p-5">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Antrian Apotek</span>
              <Pill className="w-5 h-5 text-teal-700" />
            </div>
            <div className="text-3xl font-bold text-slate-900">
              {loading ? (
                <div className="h-8 w-16 bg-slate-100 rounded animate-pulse" />
              ) : antrianApotekCount !== null ? (
                antrianApotekCount
              ) : (
                '--'
              )}
            </div>
            <p className="text-xs text-slate-500 mt-1">Resep menunggu & sedang diracik</p>
          </div>

          {/* Card 3: Ruang Tindakan Tersedia */}
          <div className="bg-white border border-slate-200 rounded-lg p-5">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Ruang Tindakan</span>
              <Activity className="w-5 h-5 text-teal-700" />
            </div>
            <div className="text-3xl font-bold text-slate-900">
              {loading ? (
                <div className="h-8 w-16 bg-slate-100 rounded animate-pulse" />
              ) : ruangTindakanTersedia !== null ? (
                ruangTindakanTersedia
              ) : (
                '--'
              )}
            </div>
            <p className="text-xs text-slate-500 mt-1">Ruangan berstatus siap digunakan</p>
          </div>

          {/* Card 4: Bed Rawat Inap Kosong */}
          <div className="bg-white border border-slate-200 rounded-lg p-5">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Bed Kosong (Inap)</span>
              <Bed className="w-5 h-5 text-teal-700" />
            </div>
            <div className="text-3xl font-bold text-slate-900">
              {loading ? (
                <div className="h-8 w-16 bg-slate-100 rounded animate-pulse" />
              ) : bedTersedia !== null ? (
                bedTersedia
              ) : (
                '--'
              )}
            </div>
            <p className="text-xs text-slate-500 mt-1">Kapasitas tempat tidur tersedia</p>
          </div>
        </div>

        {/* Row 2: Operational Breakouts */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Kolom Kiri (60%): Antrian Dokter Hari Ini */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Antrian Dokter Hari Ini
                </h2>
                <p className="text-xs text-slate-500">Pasien berkunjung per tanggal {formatDate(today)}</p>
              </div>
              <Link href="/antrian-dokter">
                <Button variant="ghost" size="sm" className="gap-1 text-xs text-teal-700 hover:text-teal-800">
                  Semua Antrian
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
            </div>

            <div className="border border-slate-200 rounded-md overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-600">
                  <tr>
                    <th className="px-3.5 py-2.5 text-left">No.</th>
                    <th className="px-3.5 py-2.5 text-left">Nama Pasien</th>
                    <th className="px-3.5 py-2.5 text-left">Dokter Tujuan</th>
                    <th className="px-3.5 py-2.5 text-left">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    Array.from({ length: 4 }).map((_, i) => (
                      <tr key={i} className="animate-pulse">
                        <td className="px-3.5 py-3"><div className="h-4 bg-slate-100 rounded w-12" /></td>
                        <td className="px-3.5 py-3"><div className="h-4 bg-slate-100 rounded w-32" /></td>
                        <td className="px-3.5 py-3"><div className="h-4 bg-slate-100 rounded w-28" /></td>
                        <td className="px-3.5 py-3"><div className="h-4 bg-slate-100 rounded w-16" /></td>
                      </tr>
                    ))
                  ) : recentAntrian.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-4 py-8 text-center text-slate-400 text-xs">
                        Belum ada antrian dokter yang tercatat hari ini.{' '}
                        <Link href="/antrian-dokter/tambah" className="text-primary underline">
                          Tambah antrian
                        </Link>
                      </td>
                    </tr>
                  ) : (
                    recentAntrian.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50">
                        <td className="px-3.5 py-2.5 font-mono font-bold text-xs text-slate-900">
                          {item.no_antrian}
                        </td>
                        <td className="px-3.5 py-2.5">
                          <div className="font-medium text-slate-900 text-xs">
                            {item.pasien?.nama ?? `Pasien #${item.id}`}
                          </div>
                          {item.pasien?.no_rm && (
                            <div className="text-[10px] text-slate-500 font-mono">
                              {item.pasien.no_rm}
                            </div>
                          )}
                        </td>
                        <td className="px-3.5 py-2.5 text-xs text-slate-700">
                          {item.dokter?.nama ?? '-'}
                        </td>
                        <td className="px-3.5 py-2.5">
                          <StatusBadge status={item.status} />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Kolom Kanan (40%): Status Ruang Tindakan */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Status Ruang Tindakan
                </h2>
                <p className="text-xs text-slate-500">Ketersediaan ruang prosedur</p>
              </div>
              <Link href="/ruang-tindakan">
                <Button variant="ghost" size="sm" className="gap-1 text-xs text-teal-700 hover:text-teal-800">
                  Kelola
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
            </div>

            <div className="space-y-2.5">
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-12 bg-slate-50 rounded-md border border-slate-100 animate-pulse" />
                ))
              ) : ruangTindakanList.length === 0 ? (
                <div className="p-6 text-center text-slate-400 text-xs">
                  Belum ada ruang tindakan terdaftar.
                </div>
              ) : (
                ruangTindakanList.slice(0, 5).map((ruang) => (
                  <div
                    key={ruang.id}
                    className="flex items-center justify-between p-3 rounded-md border border-slate-200 bg-slate-50"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-slate-500">
                          {ruang.kode_ruang}
                        </span>
                        <span className="font-medium text-slate-900 text-sm">
                          {ruang.nama_ruangan}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-500 block mt-0.5">
                        {ruang.jenis_tindakan}
                      </span>
                    </div>
                    <StatusBadge status={ruang.status} />
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
