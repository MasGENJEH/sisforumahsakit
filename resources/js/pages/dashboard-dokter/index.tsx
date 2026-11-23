import { useEffect, useState, useCallback } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head, Link, usePage } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/shared/StatusBadge';
import type { BreadcrumbItem, SharedData } from '@/types';
import {
  Stethoscope,
  PhoneCall,
  CheckCircle2,
  FastForward,
  RotateCcw,
  Clock,
  Users,
  RefreshCw,
  ExternalLink,
  AlertCircle,
  Calendar,
  Volume2,
  VolumeX,
} from 'lucide-react';

interface Pasien {
  id: number;
  nama: string;
  no_rm: string;
}

interface Spesialisasi {
  id: number;
  nama_spesialisasi: string;
}

interface Dokter {
  id: number;
  nama: string;
  sip: string;
  spesialisasi?: Spesialisasi;
}

interface AntrianItem {
  id: number;
  no_antrian: string;
  tanggal_kunjungan: string;
  keluhan: string;
  diagnosa?: string | null;
  status: string;
  pasien?: Pasien;
  dokter?: Dokter;
  updated_at?: string;
}

const breadcrumbs: BreadcrumbItem[] = [
  {
    title: 'Dashboard',
    href: '/dashboard',
  },
  {
    title: 'Dashboard Dokter (Panggil Pasien)',
    href: '/dashboard-dokter',
  },
];

export default function DashboardDokter() {
  const { auth } = usePage<SharedData>().props;
  const isAdmin = auth.user?.role?.toLowerCase() === 'admin' || auth.user?.jabatan?.toLowerCase() === 'admin';

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [dokter, setDokter] = useState<Dokter | null>(null);
  const [allDokters, setAllDokters] = useState<Dokter[]>([]);
  const [selectedDokterId, setSelectedDokterId] = useState<number | null>(null);

  const [antrianMenunggu, setAntrianMenunggu] = useState<AntrianItem[]>([]);
  const [antrianDipanggil, setAntrianDipanggil] = useState<AntrianItem | null>(null);
  const [antrianRiwayat, setAntrianRiwayat] = useState<AntrianItem[]>([]);

  const [soundEnabled, setSoundEnabled] = useState(true);

  // Simple Web Audio API Chime
  const playChime = () => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const osc1 = audioCtx.createOscillator();
      const osc2 = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc1.type = 'sine';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
      osc1.frequency.setValueAtTime(880, audioCtx.currentTime + 0.15); // A5

      gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.6);

      osc1.connect(gain);
      gain.connect(audioCtx.destination);
      osc1.start();
      osc1.stop(audioCtx.currentTime + 0.6);
    } catch {
      // Audio not supported or blocked by user gesture policy
    }
  };

  const getCsrfToken = () => {
    // 1. Ambil dari meta tag <meta name="csrf-token" content="..."> yang selalu dirender oleh Blade
    const metaToken = (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content;
    if (metaToken) {
      return metaToken;
    }

    // 2. Fallback: baca cookie XSRF-TOKEN jika tersedia
    const cookieMatch = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]+)/);
    if (cookieMatch) {
      return decodeURIComponent(cookieMatch[1]);
    }

    return '';
  };

  const fetchDashboardData = useCallback(() => {
    const params = new URLSearchParams();
    if (selectedDokterId) {
      params.set('dokter_id', String(selectedDokterId));
    }

    fetch(`/api/dashboard-dokter?${params}`, {
      headers: {
        'Accept': 'application/json',
      },
    })
      .then(async (res) => {
        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.message || 'Gagal memuat data dashboard.');
        }
        return res.json();
      })
      .then((json) => {
        if (json.success) {
          setDokter(json.dokter);
          if (json.all_dokters) {
            setAllDokters(json.all_dokters);
            if (!selectedDokterId && json.dokter) {
              setSelectedDokterId(json.dokter.id);
            }
          }
          setAntrianMenunggu(json.antrian_menunggu || []);
          setAntrianDipanggil(json.antrian_dipanggil || null);
          setAntrianRiwayat(json.antrian_riwayat || []);
          setError(null);
        } else {
          setError(json.message || 'Gagal memuat antrian.');
        }
      })
      .catch((err) => {
        setError(err.message || 'Koneksi ke server gagal.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, [selectedDokterId]);

  useEffect(() => {
    fetchDashboardData();
    // Auto-refresh queue every 10 seconds
    const interval = setInterval(fetchDashboardData, 10000);
    return () => clearInterval(interval);
  }, [fetchDashboardData]);

  const handleAction = async (antrianId: number, action: 'panggil' | 'mulai-periksa' | 'lewati' | 'selesai') => {
    setActionLoading(antrianId);
    setMessage(null);
    try {
      const res = await fetch(`/api/antrian-dokter/${antrianId}/${action}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'X-CSRF-TOKEN': getCsrfToken(),
        },
        credentials: 'same-origin',
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || 'Gagal melakukan aksi.');
      }

      setMessage({ type: 'success', text: json.message });
      if (action === 'panggil') {
        playChime();
      }
      fetchDashboardData();
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Terjadi kesalahan.';
      setMessage({ type: 'error', text: errorMsg });
    } finally {
      setActionLoading(null);
    }
  };

  const handleCallNext = () => {
    if (antrianMenunggu.length > 0) {
      handleAction(antrianMenunggu[0].id, 'panggil');
    }
  };

  const todayStr = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title="Dashboard Dokter — Panggil Pasien" />

      <div className="flex flex-1 flex-col gap-6 p-4 md:p-6 max-w-7xl mx-auto w-full">
        {/* Top Header Card */}
        <div className="bg-white dark:bg-card border rounded-xl p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="size-14 rounded-xl bg-teal-100 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 flex items-center justify-center shrink-0 border border-teal-200 dark:border-teal-800">
              <Stethoscope className="size-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                  {dokter ? dokter.nama : 'Dashboard Dokter'}
                </h1>
                {dokter?.spesialisasi && (
                  <span className="text-xs px-2.5 py-0.5 rounded-full font-medium bg-teal-50 text-teal-800 dark:bg-teal-950 dark:text-teal-300 border border-teal-200 dark:border-teal-800">
                    {dokter.spesialisasi.nama_spesialisasi}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs md:text-sm text-slate-500 dark:text-muted-foreground mt-1">
                {dokter?.sip && <span>SIP: {dokter.sip}</span>}
                <span>•</span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="size-3.5" />
                  {todayStr}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Admin Doctor Selector */}
            {isAdmin && allDokters.length > 0 && (
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Pilih Dokter:</span>
                <select
                  value={selectedDokterId ?? ''}
                  onChange={(e) => setSelectedDokterId(Number(e.target.value))}
                  className="text-xs border rounded-lg px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900 font-medium text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  {allDokters.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.nama} {d.spesialisasi ? `(${d.spesialisasi.nama_spesialisasi})` : ''}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <Button
              variant="outline"
              size="sm"
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="gap-1.5 text-xs"
              title={soundEnabled ? 'Matikan suara bel' : 'Nyalakan suara bel'}
            >
              {soundEnabled ? <Volume2 className="size-3.5 text-teal-600" /> : <VolumeX className="size-3.5 text-slate-400" />}
              {soundEnabled ? 'Suara Aktif' : 'Mute'}
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={fetchDashboardData}
              disabled={loading}
              className="gap-1.5 text-xs"
            >
              <RefreshCw className={`size-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>

            {dokter && (
              <Button asChild variant="secondary" size="sm" className="gap-1.5 text-xs">
                <Link href={`/display/poli/${dokter.id}`} target="_blank">
                  <ExternalLink className="size-3.5" />
                  Buka Layar Display Poli
                </Link>
              </Button>
            )}
          </div>
        </div>

        {/* Alerts / Notifications */}
        {message && (
          <div
            className={`p-4 rounded-xl border text-sm flex items-center justify-between ${
              message.type === 'success'
                ? 'bg-emerald-50 text-emerald-900 border-emerald-300 dark:bg-emerald-950/40 dark:text-emerald-200 dark:border-emerald-800'
                : 'bg-rose-50 text-rose-900 border-rose-300 dark:bg-rose-950/40 dark:text-rose-200 dark:border-rose-800'
            }`}
          >
            <div className="flex items-center gap-2">
              {message.type === 'success' ? <CheckCircle2 className="size-4 shrink-0" /> : <AlertCircle className="size-4 shrink-0" />}
              <span>{message.text}</span>
            </div>
            <button onClick={() => setMessage(null)} className="text-xs font-bold px-2 py-0.5 opacity-70 hover:opacity-100">
              ✕
            </button>
          </div>
        )}

        {error && (
          <div className="p-4 rounded-xl border border-rose-300 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200 text-sm flex items-center gap-2">
            <AlertCircle className="size-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Main 2-Column Calling Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Waiting Queue (Menunggu) */}
          <div className="lg:col-span-5 bg-white dark:bg-card border rounded-xl shadow-xs overflow-hidden flex flex-col">
            <div className="p-4 border-b bg-slate-50/70 dark:bg-slate-900/40 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="size-2 rounded-full bg-amber-500 animate-pulse" />
                <h2 className="font-semibold text-slate-900 dark:text-slate-100 text-sm flex items-center gap-1.5">
                  <Users className="size-4 text-amber-600" />
                  Antrian Menunggu
                </h2>
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300 dark:bg-amber-950/60 dark:text-amber-200">
                  {antrianMenunggu.length}
                </span>
              </div>

              <Button
                size="sm"
                onClick={handleCallNext}
                disabled={antrianMenunggu.length === 0 || actionLoading !== null}
                className="bg-teal-600 hover:bg-teal-700 text-white text-xs gap-1 shadow-xs"
              >
                <PhoneCall className="size-3.5" />
                Panggil Berikutnya
              </Button>
            </div>

            <div className="p-4 flex-1 overflow-y-auto max-h-[460px] divide-y divide-slate-100 dark:divide-slate-800">
              {antrianMenunggu.length === 0 ? (
                <div className="text-center py-12 text-slate-400 dark:text-muted-foreground text-sm flex flex-col items-center">
                  <Users className="size-10 stroke-[1.5] mb-2 opacity-40" />
                  <p className="font-medium">Tidak ada antrian menunggu</p>
                  <p className="text-xs text-slate-400 mt-0.5">Semua antrian telah dipanggil atau belum ada pasien baru.</p>
                </div>
              ) : (
                antrianMenunggu.map((item, idx) => (
                  <div key={item.id} className="py-3.5 flex items-center justify-between gap-3 first:pt-1 last:pb-1">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="size-9 rounded-lg bg-amber-100 dark:bg-amber-950/70 border border-amber-300 dark:border-amber-700 flex items-center justify-center font-bold text-xs text-amber-900 dark:text-amber-200 shrink-0">
                        {idx + 1}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-sm text-teal-700 dark:text-teal-400">
                            {item.no_antrian}
                          </span>
                          <span className="font-medium text-slate-900 dark:text-slate-100 text-sm truncate">
                            {item.pasien?.nama ?? 'Pasien'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-muted-foreground mt-0.5">
                          {item.pasien?.no_rm && <span>RM: {item.pasien.no_rm}</span>}
                          {item.keluhan && (
                            <>
                              <span>•</span>
                              <span className="truncate max-w-[180px]">{item.keluhan}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <Button
                      size="sm"
                      variant="outline"
                      disabled={actionLoading !== null}
                      onClick={() => handleAction(item.id, 'panggil')}
                      className="border-teal-300 hover:bg-teal-50 hover:text-teal-700 dark:border-teal-800 text-xs gap-1 shrink-0 font-medium"
                    >
                      <PhoneCall className="size-3" />
                      Panggil
                    </Button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Right Column: Currently Active Calling Card (Sedang Dipanggil) */}
          <div className="lg:col-span-7 bg-white dark:bg-card border rounded-xl shadow-xs overflow-hidden flex flex-col justify-between">
            <div className="p-4 border-b bg-teal-50/70 dark:bg-teal-950/30 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="size-2.5 rounded-full bg-teal-500 animate-ping" />
                <h2 className="font-semibold text-teal-900 dark:text-teal-200 text-sm">
                  Pasien Sedang Dipanggil di Display
                </h2>
              </div>
              {antrianDipanggil && (
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-200 border border-teal-300">
                  Status: Dipanggil
                </span>
              )}
            </div>

            <div className="p-6 md:p-8 flex-1 flex flex-col items-center justify-center text-center">
              {antrianDipanggil ? (
                <div className="w-full max-w-lg space-y-5">
                  <div className="inline-block px-3 py-1 rounded-full bg-teal-100 dark:bg-teal-950 border border-teal-300 dark:border-teal-700 text-teal-800 dark:text-teal-300 text-xs font-bold uppercase tracking-wider">
                    Nomor Antrian
                  </div>

                  {/* Gigantic Queue Number */}
                  <div className="text-6xl md:text-8xl font-black font-mono tracking-tight text-teal-600 dark:text-teal-400 drop-shadow-xs">
                    {antrianDipanggil.no_antrian}
                  </div>

                  <div>
                    <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                      {antrianDipanggil.pasien?.nama ?? 'Nama Pasien'}
                    </h3>
                    {antrianDipanggil.pasien?.no_rm && (
                      <p className="text-sm text-slate-500 dark:text-muted-foreground mt-1 font-mono">
                        No. Rekam Medis: {antrianDipanggil.pasien.no_rm}
                      </p>
                    )}
                  </div>

                  {antrianDipanggil.keluhan && (
                    <div className="p-3.5 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800 text-left text-xs md:text-sm">
                      <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-0.5">Keluhan Utama:</span>
                      <p className="text-slate-600 dark:text-slate-400">{antrianDipanggil.keluhan}</p>
                    </div>
                  )}

                  {/* Doctor Calling Actions */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
                    <Button
                      variant="outline"
                      onClick={() => handleAction(antrianDipanggil.id, 'panggil')}
                      disabled={actionLoading !== null}
                      className="border-teal-300 hover:bg-teal-50 dark:border-teal-800 text-teal-800 dark:text-teal-200 text-xs gap-1.5 py-5"
                    >
                      <RotateCcw className="size-4" />
                      Panggil Ulang
                    </Button>

                    <Button
                      variant="outline"
                      onClick={() => handleAction(antrianDipanggil.id, 'lewati')}
                      disabled={actionLoading !== null}
                      className="border-rose-300 text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-300 text-xs gap-1.5 py-5"
                    >
                      <FastForward className="size-4" />
                      Lewati Pasien
                    </Button>

                    <Button
                      onClick={() => handleAction(antrianDipanggil.id, 'mulai-periksa')}
                      disabled={actionLoading !== null}
                      className="bg-teal-600 hover:bg-teal-700 text-white text-xs gap-1.5 py-5 shadow-sm font-semibold"
                    >
                      <CheckCircle2 className="size-4" />
                      Mulai Periksa
                    </Button>
                  </div>

                  <div className="pt-2 text-center">
                    <Button asChild variant="link" size="sm" className="text-xs text-teal-600 dark:text-teal-400 gap-1">
                      <Link href={`/antrian-dokter/${antrianDipanggil.id}`}>
                        Buka Halaman Detail Pasien / Resep / Tindakan
                        <ExternalLink className="size-3" />
                      </Link>
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="py-12 text-slate-400 dark:text-muted-foreground flex flex-col items-center">
                  <div className="size-16 rounded-full bg-slate-100 dark:bg-slate-800/60 flex items-center justify-center mb-3">
                    <PhoneCall className="size-7 opacity-40" />
                  </div>
                  <h3 className="font-semibold text-slate-700 dark:text-slate-300 text-base">Belum Ada Panggilan Aktif</h3>
                  <p className="text-xs text-slate-500 max-w-sm mt-1">
                    Silakan klik tombol <span className="font-bold text-teal-600">"Panggil Berikutnya"</span> atau pilih tombol <span className="font-bold text-teal-600">"Panggil"</span> di daftar antrian menunggu di sebelah kiri.
                  </p>
                </div>
              )}
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-900/30 border-t text-xs text-slate-500 flex items-center justify-between">
              <span>Status panggilan diperbarui otomatis di Layar Display Publik</span>
              <span className="font-mono text-[11px]">Polling: 10s</span>
            </div>
          </div>
        </div>

        {/* Bottom Section: Today's Calling History (Riwayat Pasien Hari Ini) */}
        <div className="bg-white dark:bg-card border rounded-xl shadow-xs overflow-hidden">
          <div className="p-4 border-b bg-slate-50/70 dark:bg-slate-900/40 flex items-center justify-between">
            <h2 className="font-semibold text-slate-900 dark:text-slate-100 text-sm flex items-center gap-2">
              <Clock className="size-4 text-slate-500" />
              Riwayat Pasien Hari Ini (Diproses / Selesai / Dilewati)
            </h2>
            <span className="text-xs text-slate-500">
              Total {antrianRiwayat.length} Pasien
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 dark:bg-slate-900/60 text-slate-600 dark:text-slate-400 border-b uppercase font-semibold">
                <tr>
                  <th className="px-4 py-3">No. Antrian</th>
                  <th className="px-4 py-3">Pasien</th>
                  <th className="px-4 py-3">No. RM</th>
                  <th className="px-4 py-3">Keluhan / Diagnosa</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {antrianRiwayat.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-slate-400">
                      Belum ada riwayat pasien untuk hari ini.
                    </td>
                  </tr>
                ) : (
                  antrianRiwayat.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-900/40 transition-colors">
                      <td className="px-4 py-3 font-mono font-bold text-teal-700 dark:text-teal-400">
                        {item.no_antrian}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                        {item.pasien?.nama ?? '-'}
                      </td>
                      <td className="px-4 py-3 font-mono text-slate-500">
                        {item.pasien?.no_rm ?? '-'}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300 max-w-xs truncate">
                        {item.diagnosa ? `Diagnosa: ${item.diagnosa}` : item.keluhan}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={item.status} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {/* Recall skipped patient */}
                          {item.status === 'Dilewati' && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleAction(item.id, 'panggil')}
                              disabled={actionLoading !== null}
                              className="text-xs h-7 px-2 border-teal-300 hover:bg-teal-50 text-teal-700 gap-1"
                              title="Panggil kembali pasien yang dilewati"
                            >
                              <RotateCcw className="size-3" />
                              Panggil Kembali
                            </Button>
                          )}

                          {/* Finish active consultation */}
                          {item.status === 'Diproses' && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleAction(item.id, 'selesai')}
                              disabled={actionLoading !== null}
                              className="text-xs h-7 px-2 border-emerald-300 hover:bg-emerald-50 text-emerald-700 gap-1"
                            >
                              <CheckCircle2 className="size-3" />
                              Selesai
                            </Button>
                          )}

                          <Button asChild size="sm" variant="ghost" className="text-xs h-7 px-2">
                            <Link href={`/antrian-dokter/${item.id}`}>Detail</Link>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
