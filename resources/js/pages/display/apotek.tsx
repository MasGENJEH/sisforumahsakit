import { useEffect, useState, useRef, useCallback } from 'react';
import { Head } from '@inertiajs/react';
import {
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  Clock,
  Calendar,
  Pill,
  Users,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

interface Pasien {
  id: number;
  nama: string;
  no_rm?: string;
}

interface Pegawai {
  id: number;
  nama: string;
}

interface AntrianApotekItem {
  id: number;
  no_antrian_apotek: string;
  status: string;
  pasien?: Pasien;
  pegawai?: Pegawai;
}

interface DisplayApotekData {
  siap_diambil_aktif: AntrianApotekItem | null;
  menunggu: AntrianApotekItem[];
  siap_diambil_riwayat: AntrianApotekItem[];
}

export default function DisplayApotek() {
  const [data, setData] = useState<DisplayApotekData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);

  const prevCalledNumberRef = useRef<string | null>(null);

  // Live ticking clock
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Web Audio API Chime synthesizer for pharmacy calls
  const playCallChime = useCallback(() => {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const audioCtx = new AudioCtx();
      const osc1 = audioCtx.createOscillator();
      const osc2 = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc1.type = 'sine';
      osc2.type = 'sine';

      // 2-tone chime: E5 (659.25Hz) -> A5 (880.00Hz)
      const now = audioCtx.currentTime;
      osc1.frequency.setValueAtTime(659.25, now);
      osc2.frequency.setValueAtTime(880.00, now + 0.18);

      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.0);

      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(audioCtx.destination);

      osc1.start(now);
      osc1.stop(now + 0.25);
      osc2.start(now + 0.18);
      osc2.stop(now + 1.0);
    } catch {
      // Audio autoplay blocked by browser policy
    }
  }, [soundEnabled]);

  const fetchData = useCallback(() => {
    fetch('/api/display/apotek', { headers: { 'Accept': 'application/json' } })
      .then((res) => {
        if (!res.ok) {
          throw new Error('Gagal memuat data antrian apotek');
        }
        return res.json();
      })
      .then((json: DisplayApotekData) => {
        setData(json);
        setError(null);
        const newCalledNumber = json.siap_diambil_aktif?.no_antrian_apotek || null;
        if (newCalledNumber && newCalledNumber !== prevCalledNumberRef.current) {
          if (prevCalledNumberRef.current !== null) {
            playCallChime();
          }
          prevCalledNumberRef.current = newCalledNumber;
        }
      })
      .catch((err) => {
        setError(err.message || 'Koneksi terputus. Mencoba menghubungkan kembali...');
      })
      .finally(() => setLoading(false));
  }, [playCallChime]);

  // Polling every 5 seconds
  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const formattedTime = currentTime.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const formattedDate = currentTime.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-between overflow-x-hidden font-sans select-none antialiased">
      <Head title="Layar Display Panggilan Antrian Apotek" />

      {/* Top Header Bar */}
      <header className="bg-card border-b border-border px-6 py-4 flex items-center justify-between sticky top-0 z-50 shadow-2xs">
        <div className="flex items-center gap-4">
          <div className="size-12 rounded-xl bg-primary flex items-center justify-center text-white shadow-xs">
            <Pill className="size-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold tracking-wider uppercase text-primary">
                Instalasi Farmasi dan Apotek
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2 py-0.5 rounded-full bg-teal-50 text-primary border border-primary/30">
                <span className="size-2 rounded-full bg-primary" />
                Terhubung
              </span>
            </div>
            <h1 className="text-xl md:text-2xl font-bold tracking-tight text-foreground">
              RS UMAH SAKIT: LOKET PENGAMBILAN OBAT
            </h1>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="min-h-[44px] min-w-[44px] px-3 py-2 rounded-lg bg-card hover:bg-accent/40 text-foreground border border-border transition-colors flex items-center gap-2 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
            aria-label={soundEnabled ? 'Matikan Suara Bel' : 'Nyalakan Suara Bel'}
            title={soundEnabled ? 'Matikan Suara Bel' : 'Nyalakan Suara Bel (Klik untuk mengaktifkan)'}
          >
            {soundEnabled ? (
              <>
                <Volume2 className="size-4 text-primary" />
                <span className="hidden sm:inline">Suara Aktif</span>
              </>
            ) : (
              <>
                <VolumeX className="size-4 text-muted-foreground" />
                <span className="hidden sm:inline">Suara Nonaktif</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            className="min-h-[44px] min-w-[44px] px-3 py-2 rounded-lg bg-card hover:bg-accent/40 text-foreground border border-border transition-colors flex items-center gap-2 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
            aria-label={isFullscreen ? 'Keluar Layar Penuh' : 'Masuk Layar Penuh'}
            title="Layar Penuh (Fullscreen)"
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="size-4" />
                <span className="hidden sm:inline">Keluar</span>
              </>
            ) : (
              <>
                <Maximize2 className="size-4" />
                <span className="hidden sm:inline">Layar Penuh</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Network Alert (Error State) */}
      {error && (
        <div className="bg-amber-50 border-b border-amber-300 px-6 py-2.5 text-xs text-amber-900 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="size-4 text-amber-700 shrink-0" />
            <span className="font-medium">{error}</span>
          </div>
          <span className="text-[11px] text-amber-800">Menghubungkan ulang otomatis...</span>
        </div>
      )}

      {/* Main 3-Column Display Body */}
      <main className="flex-1 p-4 md:p-6 lg:p-8 flex flex-col justify-center max-w-[1920px] mx-auto w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Column 1: Waiting Queue (Menunggu Racik / Diproses) */}
          <div className="lg:col-span-3 bg-card border border-border rounded-2xl p-5 flex flex-col justify-between shadow-2xs">
            <div>
              <div className="flex items-center justify-between pb-3.5 border-b border-border">
                <div className="flex items-center gap-2">
                  <div className="size-2.5 rounded-full bg-amber-500" />
                  <h2 className="font-bold text-sm tracking-wide uppercase text-foreground">
                    Sedang Disiapkan
                  </h2>
                </div>
                <span className="text-xs font-medium text-muted-foreground">4 Antrian Berikutnya</span>
              </div>

              <div className="mt-4 space-y-3">
                {data?.menunggu && data.menunggu.length > 0 ? (
                  data.menunggu.slice(0, 4).map((item, idx) => (
                    <div
                      key={item.id}
                      className="bg-secondary/40 border border-border rounded-xl p-3.5 flex items-center justify-between transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="size-7 rounded-lg bg-card border border-border font-bold text-xs flex items-center justify-center text-foreground/90 shrink-0">
                          {idx + 1}
                        </span>
                        <div className="min-w-0">
                          <span className="text-2xl font-black font-mono text-foreground tracking-wider block">
                            {item.no_antrian_apotek}
                          </span>
                          <p className="text-xs text-muted-foreground font-medium truncate max-w-[140px]">
                            {item.pasien?.nama ?? 'Pasien'}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`text-[11px] font-bold px-2.5 py-1 rounded-md border shrink-0 ${
                          item.status === 'Diproses'
                            ? 'bg-blue-50 text-blue-900 border-blue-200'
                            : 'bg-amber-50 text-amber-900 border-amber-300'
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12 text-muted-foreground text-sm">
                    <Users className="size-8 mx-auto mb-2 opacity-40 text-muted-foreground" />
                    <p className="font-medium text-muted-foreground">Tidak ada obat dalam antrian</p>
                    <p className="text-xs text-muted-foreground mt-1">Semua resep telah selesai diproses.</p>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-border/60 text-xs text-muted-foreground text-center">
              Resep sedang disiapkan dan diverifikasi oleh tim apoteker.
            </div>
          </div>

          {/* Column 2: Currently Called Number (Siap Diambil - THE PROMINENT MAIN CARD) */}
          <div className="lg:col-span-6 bg-card border-2 border-emerald-500/80 rounded-3xl p-6 md:p-8 flex flex-col justify-between items-center text-center shadow-md relative overflow-hidden">
            <div className="w-full">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-800 font-bold text-xs tracking-wider uppercase">
                <CheckCircle2 className="size-3.5 text-emerald-700" />
                Panggilan Pengambilan Obat
              </div>
              <h2 className="text-xs md:text-sm font-semibold text-muted-foreground uppercase tracking-wide mt-2">
                Silakan Menuju ke Loket Farmasi
              </h2>
            </div>

            {/* The Grand Highlighted Number */}
            <div className="my-6 md:my-8 w-full">
              {data?.siap_diambil_aktif ? (
                <div className="space-y-3">
                  <div className="text-8xl sm:text-9xl md:text-[11rem] lg:text-[12rem] font-black font-mono tracking-tighter text-emerald-700 leading-none py-1 select-all">
                    {data.siap_diambil_aktif.no_antrian_apotek}
                  </div>

                  <div className="pt-2">
                    <div className="text-2xl md:text-4xl font-extrabold text-foreground tracking-tight">
                      {data.siap_diambil_aktif.pasien?.nama ?? 'Nama Pasien'}
                    </div>
                    <div className="inline-block mt-3 px-5 py-2 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-sm md:text-base font-bold">
                      Silakan ke Loket Apotek dengan membawa lembar resep
                    </div>
                  </div>
                </div>
              ) : (
                <div className="py-12 space-y-3">
                  <div className="size-16 rounded-2xl bg-muted mx-auto flex items-center justify-center text-muted-foreground">
                    <Pill className="size-8" />
                  </div>
                  <div className="text-2xl font-bold text-foreground/90">
                    Belum Ada Panggilan Obat
                  </div>
                  <p className="text-xs md:text-sm text-muted-foreground max-w-sm mx-auto">
                    Apoteker sedang menyiapkan resep obat. Nomor antrian Anda akan tertera di sini saat obat siap diserahkan.
                  </p>
                </div>
              )}
            </div>

            {/* Apoteker PJ Info */}
            <div className="w-full pt-4 border-t border-border/60 flex items-center justify-between text-xs text-muted-foreground font-medium">
              <span>Apoteker Penanggung Jawab:</span>
              <span className="font-bold text-foreground text-sm">
                {data?.siap_diambil_aktif?.pegawai?.nama ?? 'Petugas Farmasi'}
              </span>
            </div>
          </div>

          {/* Column 3: Ready History (Maksimal 4 Nomor Siap Diambil Sebelumnya) */}
          <div className="lg:col-span-3 bg-card border border-border rounded-2xl p-5 flex flex-col justify-between shadow-2xs">
            <div>
              <div className="flex items-center justify-between pb-3.5 border-b border-border">
                <div className="flex items-center gap-2">
                  <div className="size-2.5 rounded-full bg-primary" />
                  <h2 className="font-bold text-sm tracking-wide uppercase text-foreground">
                    Sudah Dipanggil
                  </h2>
                </div>
                <span className="text-xs font-medium text-muted-foreground">4 Nomor Terakhir</span>
              </div>

              <div className="mt-4 space-y-3">
                {data?.siap_diambil_riwayat && data.siap_diambil_riwayat.length > 0 ? (
                  data.siap_diambil_riwayat.slice(0, 4).map((item) => (
                    <div
                      key={item.id}
                      className="bg-secondary/40 border border-border rounded-xl p-3.5 flex items-center justify-between"
                    >
                      <div className="min-w-0">
                        <span className="text-2xl font-black font-mono text-foreground tracking-wider block">
                          {item.no_antrian_apotek}
                        </span>
                        <p className="text-xs text-muted-foreground font-medium truncate max-w-[140px]">
                          {item.pasien?.nama ?? 'Pasien'}
                        </p>
                      </div>
                      <span className="text-[11px] font-bold px-2.5 py-1 rounded-md bg-muted text-foreground/90 border border-border shrink-0">
                        {item.status}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12 text-muted-foreground text-sm">
                    <Clock className="size-8 mx-auto mb-2 opacity-40 text-muted-foreground" />
                    <p className="font-medium text-muted-foreground">Belum ada riwayat panggilan</p>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-border/60 text-xs text-muted-foreground text-center">
              Pasien yang terlewat dapat langsung melapor ke loket apotek.
            </div>
          </div>
        </div>
      </main>

      {/* Bottom Footer Info Bar */}
      <footer className="bg-card border-t border-border px-6 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-2 text-xs text-muted-foreground font-medium shadow-2xs">
        <div className="flex items-center gap-3">
          <span className="font-bold text-primary uppercase tracking-wider shrink-0">
            Informasi Pelayanan:
          </span>
          <span className="truncate max-w-3xl text-foreground/90">
            Periksa kembali kesesuaian nama pasien, jumlah obat, dan aturan pakai bersama petugas apotek sebelum meninggalkan loket.
          </span>
        </div>

        <div className="flex items-center gap-4 shrink-0 font-mono">
          <div className="flex items-center gap-1.5 text-foreground/90 font-medium">
            <Calendar className="size-3.5 text-primary" />
            <span>{formattedDate}</span>
          </div>
          <div className="flex items-center gap-1.5 text-primary font-bold text-sm">
            <Clock className="size-3.5 text-primary" />
            <span>{formattedTime} WIB</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
