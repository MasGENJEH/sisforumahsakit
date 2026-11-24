import { useEffect, useState, useRef, useCallback } from 'react';
import { Head, Link } from '@inertiajs/react';
import {
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  Clock,
  Calendar,
  Building2,
  Stethoscope,
  Users,
  Radio,
  ArrowRight,
  AlertCircle,
  RefreshCcw,
} from 'lucide-react';

interface Pasien {
  id: number;
  nama: string;
  no_rm?: string;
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
  status: string;
  pasien?: Pasien;
}

interface SinglePoliData {
  dokter: Dokter | null;
  dipanggil_aktif: AntrianItem | null;
  menunggu: AntrianItem[];
  dipanggil_riwayat: AntrianItem[];
}

interface MultiPoliItem {
  dokter: Dokter;
  dipanggil_aktif: AntrianItem | null;
  menunggu_count: number;
  menunggu: AntrianItem[];
}

interface Props {
  dokterId?: string | number | null;
}

export default function DisplayPoli({ dokterId }: Props) {
  const [data, setData] = useState<SinglePoliData | null>(null);
  const [multiData, setMultiData] = useState<MultiPoliItem[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(() => {
    try {
      return localStorage.getItem('display_sound') !== 'false';
    } catch {
      return true;
    }
  });

  const [isPlaying, setIsPlaying] = useState(false);
  const prevCalledNumberRef = useRef<string | null>(null);
  const audioQueueRef = useRef<{ nomor: string; tujuan: string }[]>([]);

  // Live ticking clock
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Format nomor antrian untuk diucapkan, contoh: "POLI-0002" -> "POLI nol nol nol dua"
  const formatNomorAntrian = useCallback((kode: string): string => {
    const petaAngka: Record<string, string> = {
      "0": "nol",
      "1": "satu",
      "2": "dua",
      "3": "tiga",
      "4": "empat",
      "5": "lima",
      "6": "enam",
      "7": "tujuh",
      "8": "delapan",
      "9": "sembilan",
    };
    return kode
      .replace("-", " ")
      .split("")
      .map((karakter) => petaAngka[karakter] ?? karakter)
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();
  }, []);

  // Putar file chime (bel) sampai selesai
  const putarChime = useCallback((url: string): Promise<void> => {
    return new Promise((resolve) => {
      const audio = new Audio(url);
      audio.onended = resolve;
      audio.onerror = resolve;
      audio.play().catch(resolve);
    });
  }, []);

  // Ucapkan teks via Web Speech API (bahasa Indonesia)
  const ucapkanTeks = useCallback((teks: string): Promise<void> => {
    return new Promise((resolve) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        resolve();
        return;
      }
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(teks);
      utterance.lang = 'id-ID';
      utterance.rate = 0.95;
      utterance.pitch = 1;
      utterance.volume = 1;
      utterance.onend = resolve;
      utterance.onerror = resolve;
      window.speechSynthesis.speak(utterance);
    });
  }, []);

  // Proses antrean suara berurutan: chime -> ucapan nomor + tujuan
  const prosesAntreanSuara = useCallback(async () => {
    if (audioQueueRef.current.length === 0) {
      setIsPlaying(false);
      return;
    }
    const item = audioQueueRef.current.shift();
    if (!item) {
      setIsPlaying(false);
      return;
    }
    setIsPlaying(true);
    const nomorTerbaca = formatNomorAntrian(item.nomor);
    const kalimat = `Nomor antrian ${nomorTerbaca}, silakan menuju ${item.tujuan}`;
    try {
      await putarChime('/sounds/chime.mp3');
      await ucapkanTeks(kalimat);
    } catch {
      // Gagal memutar suara, lanjut ke antrean berikutnya
    }
    setIsPlaying(false);
    prosesAntreanSuara();
  }, [formatNomorAntrian, putarChime, ucapkanTeks]);

  // Masukkan panggilan baru ke antrean suara
  const panggilAntrianSuara = useCallback(
    (nomor: string, tujuan: string) => {
      if (!soundEnabled) return;
      audioQueueRef.current.push({ nomor, tujuan });
      prosesAntreanSuara();
    },
    [soundEnabled, prosesAntreanSuara]
  );

  const fetchData = useCallback(() => {
    const url = dokterId ? `/api/display/poli?dokter_id=${dokterId}` : '/api/display/poli/semua';
    fetch(url, { headers: { 'Accept': 'application/json' } })
      .then((res) => {
        if (!res.ok) {
          throw new Error('Gagal memuat data antrian poliklinik');
        }
        return res.json();
      })
      .then((json) => {
        setError(null);
        if (dokterId) {
          setData(json);
          const newCalledNumber = json.dipanggil_aktif?.no_antrian || null;
          const tujuan =
            json.dokter?.spesialisasi?.nama_spesialisasi ??
            json.dokter?.nama ??
            'Ruang Pemeriksaan';
          if (newCalledNumber && newCalledNumber !== prevCalledNumberRef.current) {
            if (prevCalledNumberRef.current !== null) {
              panggilAntrianSuara(newCalledNumber, tujuan);
            }
            prevCalledNumberRef.current = newCalledNumber;
          }
        } else {
          setMultiData(json);
        }
      })
      .catch((err) => {
        setError(err.message || 'Koneksi terputus. Mencoba menghubungkan kembali...');
      })
      .finally(() => setLoading(false));
  }, [dokterId, panggilAntrianSuara]);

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
      <Head title="Layar Display Panggilan Antrian Poli" />

      {/* Top Header Bar */}
      <header className="bg-card border-b border-border px-6 py-4 flex items-center justify-between sticky top-0 z-50 shadow-2xs">
        <div className="flex items-center gap-4">
          <div className="size-12 rounded-xl bg-primary flex items-center justify-center text-white shadow-xs">
            <Building2 className="size-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold tracking-wider uppercase text-primary">
                Sistem Panggilan Antrian Pasien
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2 py-0.5 rounded-full bg-teal-50 text-primary border border-primary/30">
                <span className="size-2 rounded-full bg-primary" />
                Terhubung
              </span>
            </div>
            <h1 className="text-xl md:text-2xl font-bold tracking-tight text-foreground">
              RS UMAH SAKIT: {dokterId && data?.dokter?.spesialisasi ? data.dokter.spesialisasi.nama_spesialisasi : 'POLIKLINIK RAWAT JALAN'}
            </h1>
          </div>
        </div>

        {/* Doctor Info & Control Buttons */}
        <div className="flex items-center gap-4">
          {dokterId && data?.dokter && (
            <div className="hidden md:flex flex-col text-right">
              <span className="text-sm font-bold text-foreground">{data.dokter.nama}</span>
              <span className="text-xs text-muted-foreground font-mono">SIP: {data.dokter.sip}</span>
            </div>
          )}

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                const next = !soundEnabled;
                setSoundEnabled(next);
                try {
                  localStorage.setItem('display_sound', String(next));
                } catch {
                  // localStorage tidak tersedia, abaikan
                }
              }}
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

            {dokterId && (
              <Link
                href="/display/poli"
                className="min-h-[44px] px-3.5 py-2 text-xs font-semibold rounded-lg bg-card hover:bg-accent/40 text-foreground border border-border flex items-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                Semua Poli
              </Link>
            )}
          </div>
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

      {/* Main Display Body */}
      <main className="flex-1 p-4 md:p-6 lg:p-8 flex flex-col justify-center max-w-[1920px] mx-auto w-full">
        {dokterId ? (
          /* ======================================================== */
          /* SINGLE DOCTOR DISPLAY (Dedicated Room Display Screen)    */
          /* ======================================================== */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Column 1: Waiting Queue (4 nomor sebelum/menunggu) */}
            <div className="lg:col-span-3 bg-card border border-border rounded-2xl p-5 flex flex-col justify-between shadow-2xs">
              <div>
                <div className="flex items-center justify-between pb-3.5 border-b border-border">
                  <div className="flex items-center gap-2">
                    <div className="size-2.5 rounded-full bg-amber-500" />
                    <h2 className="font-bold text-sm tracking-wide uppercase text-foreground">
                      Antrian Menunggu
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
                              {item.no_antrian}
                            </span>
                            <p className="text-xs text-muted-foreground font-medium truncate max-w-[140px]">
                              {item.pasien?.nama ?? 'Pasien'}
                            </p>
                          </div>
                        </div>
                        <span className="text-[11px] font-bold px-2.5 py-1 rounded-md bg-amber-50 text-amber-900 border border-amber-300 shrink-0">
                          Menunggu
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-12 text-muted-foreground text-sm">
                      <Users className="size-8 mx-auto mb-2 opacity-40 text-muted-foreground" />
                      <p className="font-medium text-muted-foreground">Tidak ada antrian menunggu</p>
                      <p className="text-xs text-muted-foreground mt-1">Semua antrian telah dipanggil atau belum ada pasien baru.</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-border/60 text-xs text-muted-foreground text-center">
                Harap bersiap jika nomor antrian Anda tertera di atas.
              </div>
            </div>

            {/* Column 2: Currently Called Number (NOMOR PALING BESAR) */}
            <div
              className={
                isPlaying
                  ? 'lg:col-span-6 bg-card border-2 border-teal-400 animate-pulse rounded-3xl p-6 md:p-8 flex flex-col justify-between items-center text-center shadow-md relative overflow-hidden shadow-[0_0_24px_rgba(20,184,166,0.5)]'
                  : 'lg:col-span-6 bg-card border-2 border-teal-600/80 rounded-3xl p-6 md:p-8 flex flex-col justify-between items-center text-center shadow-md relative overflow-hidden'
              }
            >
              <div className="w-full">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-teal-50 border border-teal-300 text-primary font-bold text-xs tracking-wider uppercase">
                  <Radio className="size-3.5 text-primary" />
                  Nomor Antrian Dipanggil
                </div>
                <h2 className="text-xs md:text-sm font-semibold text-muted-foreground uppercase tracking-wide mt-2">
                  {data?.dokter?.spesialisasi?.nama_spesialisasi ?? 'Ruang Poliklinik'}
                </h2>
              </div>

              {/* The Grand Highlighted Number */}
              <div className="my-6 md:my-8 w-full">
                {data?.dipanggil_aktif ? (
                  <div className="space-y-3">
                    <div className="text-8xl sm:text-9xl md:text-[11rem] lg:text-[12rem] font-black font-mono tracking-tighter text-primary leading-none py-1 select-all">
                      {data.dipanggil_aktif.no_antrian}
                    </div>

                    <div className="pt-2">
                      <div className="text-2xl md:text-4xl font-extrabold text-foreground tracking-tight">
                        {data.dipanggil_aktif.pasien?.nama ?? 'Nama Pasien'}
                      </div>
                      <div className="inline-block mt-3 px-5 py-2 rounded-xl bg-teal-50 border border-teal-300 text-teal-900 text-sm md:text-base font-bold">
                        Silakan Masuk ke Ruang Pemeriksaan Dokter
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          panggilAntrianSuara(
                            data.dipanggil_aktif!.no_antrian,
                            data.dokter?.spesialisasi?.nama_spesialisasi ??
                              data.dokter?.nama ??
                              'Ruang Pemeriksaan'
                          );
                        }}
                        className="mt-3 px-4 py-2 rounded-lg bg-teal-100 hover:bg-teal-200 text-teal-900 text-xs font-bold transition-colors flex items-center gap-1.5"
                        aria-label="Panggil ulang suara antrian ini"
                        title="Panggil ulang suara antrian ini"
                      >
                        <RefreshCcw className="size-4" />
                        <span className="hidden sm:inline">Panggil Ulang</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="py-12 space-y-3">
                    <div className="size-16 rounded-2xl bg-muted mx-auto flex items-center justify-center text-muted-foreground">
                      <Stethoscope className="size-8" />
                    </div>
                    <div className="text-2xl font-bold text-foreground/90">
                      Menunggu Panggilan Dokter
                    </div>
                    <p className="text-xs md:text-sm text-muted-foreground max-w-sm mx-auto">
                      Dokter belum memanggil antrian berikutnya. Harap menunggu dengan tertib di ruang tunggu.
                    </p>
                  </div>
                )}
              </div>

              {/* Doctor Name at Bottom of Center Card */}
              <div className="w-full pt-4 border-t border-border/60 flex items-center justify-between text-xs text-muted-foreground font-medium">
                <span>Dokter Pemeriksa:</span>
                <span className="font-bold text-foreground text-sm">
                  {data?.dokter?.nama ?? '-'}
                </span>
              </div>
            </div>

            {/* Column 3: Called History (Maks 4 nomor status Dipanggil/Diproses) */}
            <div className="lg:col-span-3 bg-card border border-border rounded-2xl p-5 flex flex-col justify-between shadow-2xs">
              <div>
                <div className="flex items-center justify-between pb-3.5 border-b border-border">
                  <div className="flex items-center gap-2">
                    <div className="size-2.5 rounded-full bg-primary" />
                    <h2 className="font-bold text-sm tracking-wide uppercase text-foreground">
                      Riwayat Panggilan
                    </h2>
                  </div>
                  <span className="text-xs font-medium text-muted-foreground">4 Nomor Terakhir</span>
                </div>

                <div className="mt-4 space-y-3">
                  {data?.dipanggil_riwayat && data.dipanggil_riwayat.length > 0 ? (
                    data.dipanggil_riwayat.slice(0, 4).map((item) => (
                      <div
                        key={item.id}
                        className="bg-secondary/40 border border-border rounded-xl p-3.5 flex items-center justify-between"
                      >
                        <div className="min-w-0">
                          <span className="text-2xl font-black font-mono text-foreground tracking-wider block">
                            {item.no_antrian}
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
                Pasien yang telah dipanggil sebelumnya.
              </div>
            </div>
          </div>
        ) : (
          /* ======================================================== */
          /* MULTI-POLIKLINIK OVERVIEW GRID (Public Multi-TV screen)  */
          /* ======================================================== */
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-foreground tracking-tight">Status Antrian Seluruh Poliklinik</h2>
                <p className="text-xs text-muted-foreground mt-0.5">Pilih salah satu poliklinik untuk membuka layar display per-ruangan dokter</p>
              </div>
              <span className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-card text-foreground/90 border border-border shadow-2xs">
                Total {multiData?.length ?? 0} Dokter Bertugas
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {multiData && multiData.length > 0 ? (
                multiData.map((item) => (
                  <Link
                    key={item.dokter.id}
                    href={`/display/poli/${item.dokter.id}`}
                    className="group bg-card border border-border hover:border-teal-600 rounded-2xl p-5 flex flex-col justify-between transition-all hover:shadow-md cursor-pointer relative overflow-hidden"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-teal-50 text-primary border border-primary/30">
                          {item.dokter.spesialisasi?.nama_spesialisasi ?? 'Poli Spesialis'}
                        </span>
                        <ArrowRight className="size-4 text-muted-foreground group-hover:text-primary transition-colors" />
                      </div>
                      <h3 className="font-bold text-foreground text-base truncate group-hover:text-primary mt-1">
                        {item.dokter.nama}
                      </h3>
                    </div>

                    {/* Active Called Queue Card */}
                    <div className="my-4 p-4 rounded-xl bg-secondary/40 border border-border text-center">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">
                        Sedang Dipanggil
                      </span>
                      {item.dipanggil_aktif ? (
                        <>
                          <div className="text-4xl font-black font-mono text-primary">
                            {item.dipanggil_aktif.no_antrian}
                          </div>
                          <p className="text-xs text-foreground/90 font-medium truncate mt-1">
                            {item.dipanggil_aktif.pasien?.nama}
                          </p>
                        </>
                      ) : (
                        <div className="text-muted-foreground font-medium text-sm py-2">
                          Belum Ada Panggilan
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-xs text-muted-foreground border-t border-border/60 pt-3">
                      <span>Antrian Menunggu:</span>
                      <span className="font-bold text-amber-700 font-mono text-sm">
                        {item.menunggu_count} Pasien
                      </span>
                    </div>
                  </Link>
                ))
              ) : (
                <div className="col-span-full py-16 text-center text-muted-foreground bg-card border border-border rounded-2xl">
                  <Stethoscope className="size-12 mx-auto mb-3 opacity-40 text-muted-foreground" />
                  <p className="font-medium text-muted-foreground">Belum ada dokter yang bertugas hari ini</p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Bottom Footer Info Bar */}
      <footer className="bg-card border-t border-border px-6 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-2 text-xs text-muted-foreground font-medium shadow-2xs">
        <div className="flex items-center gap-3">
          <span className="font-bold text-primary uppercase tracking-wider shrink-0">
            Informasi Pelayanan:
          </span>
          <span className="truncate max-w-3xl text-foreground/90">
            Harap memperhatikan nomor antrian dan segera menuju ruang poliklinik ketika nomor Anda dipanggil oleh dokter pemeriksa.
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
