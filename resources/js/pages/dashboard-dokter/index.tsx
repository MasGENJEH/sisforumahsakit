import { StatusBadge } from '@/components/shared/StatusBadge';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem, SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    Calendar,
    CheckCircle2,
    Clock,
    ExternalLink,
    FastForward,
    PhoneCall,
    RefreshCw,
    RotateCcw,
    Stethoscope,
    Users,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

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
                Accept: 'application/json',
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
                    Accept: 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                },
                credentials: 'same-origin',
            });

            const json = await res.json().catch(() => ({}));
            if (!res.ok || !json.success) {
                throw new Error(json.message || `Gagal melakukan aksi (${res.status}: ${res.statusText || 'Error server'}).`);
            }

            setMessage({ type: 'success', text: json.message });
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

            <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 p-4 md:p-6">
                {/* Top Header Card */}
                <div className="bg-card border-border flex flex-col justify-between gap-4 rounded-xl border p-5 shadow-xs md:flex-row md:items-center">
                    <div className="flex items-center gap-4">
                        <div className="bg-primary/10 text-primary border-primary/20 flex size-14 shrink-0 items-center justify-center rounded-xl border">
                            <Stethoscope className="size-7" />
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h1 className="text-foreground text-xl font-bold tracking-tight md:text-2xl">
                                    {dokter ? dokter.nama : 'Dashboard Dokter'}
                                </h1>
                                {dokter?.spesialisasi && (
                                    <span className="bg-primary/15 text-primary border-primary/30 rounded-full border px-2.5 py-0.5 text-xs font-medium">
                                        {dokter.spesialisasi.nama_spesialisasi}
                                    </span>
                                )}
                            </div>
                            <div className="text-muted-foreground mt-1 flex flex-wrap items-center gap-3 text-xs md:text-sm">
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
                                <span className="text-muted-foreground text-xs font-semibold">Pilih Dokter:</span>
                                <select
                                    value={selectedDokterId ?? ''}
                                    onChange={(e) => setSelectedDokterId(Number(e.target.value))}
                                    className="border-input bg-secondary/50 text-foreground focus:ring-primary rounded-lg border px-2.5 py-1.5 text-xs font-medium focus:ring-2 focus:outline-none"
                                >
                                    {allDokters.map((d) => (
                                        <option key={d.id} value={d.id}>
                                            {d.nama} {d.spesialisasi ? `(${d.spesialisasi.nama_spesialisasi})` : ''}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        <Button variant="outline" size="sm" onClick={fetchDashboardData} disabled={loading} className="gap-1.5 text-xs">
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
                        className={`flex items-center justify-between rounded-xl border p-4 text-sm ${
                            message.type === 'success'
                                ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                                : 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200'
                        }`}
                    >
                        <div className="flex items-center gap-2">
                            {message.type === 'success' ? <CheckCircle2 className="size-4 shrink-0" /> : <AlertCircle className="size-4 shrink-0" />}
                            <span>{message.text}</span>
                        </div>
                        <button onClick={() => setMessage(null)} className="px-2 py-0.5 text-xs font-bold opacity-70 hover:opacity-100">
                            ✕
                        </button>
                    </div>
                )}

                {error && (
                    <div className="flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
                        <AlertCircle className="size-4 shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                {/* Main 2-Column Calling Section */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    {/* Left Column: Waiting Queue (Menunggu) */}
                    <div className="bg-card border-border flex flex-col overflow-hidden rounded-xl border shadow-xs lg:col-span-5">
                        <div className="border-border bg-secondary/50 flex items-center justify-between border-b p-4">
                            <div className="flex items-center gap-2">
                                <div className="size-2 animate-pulse rounded-full bg-amber-500" />
                                <h2 className="text-foreground flex items-center gap-1.5 text-sm font-semibold">
                                    <Users className="size-4 text-amber-600" />
                                    Antrian Menunggu
                                </h2>
                                <span className="rounded-full border border-amber-300 bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800 dark:bg-amber-950/60 dark:text-amber-200">
                                    {antrianMenunggu.length}
                                </span>
                            </div>

                            <Button
                                size="sm"
                                onClick={handleCallNext}
                                disabled={antrianMenunggu.length === 0 || actionLoading !== null}
                                className="bg-primary hover:bg-primary/90 text-primary-foreground gap-1 text-xs shadow-xs"
                            >
                                <PhoneCall className="size-3.5" />
                                Panggil Berikutnya
                            </Button>
                        </div>

                        <div className="divide-border/40 max-h-[460px] flex-1 divide-y overflow-y-auto p-4">
                            {antrianMenunggu.length === 0 ? (
                                <div className="text-muted-foreground flex flex-col items-center py-12 text-center text-sm">
                                    <Users className="mb-2 size-10 stroke-[1.5] opacity-40" />
                                    <p className="font-medium">Tidak ada antrian menunggu</p>
                                    <p className="text-muted-foreground mt-0.5 text-xs">Semua antrian telah dipanggil atau belum ada pasien baru.</p>
                                </div>
                            ) : (
                                antrianMenunggu.map((item, idx) => (
                                    <div key={item.id} className="flex items-center justify-between gap-3 py-3.5 first:pt-1 last:pb-1">
                                        <div className="flex min-w-0 items-center gap-3">
                                            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-amber-300 bg-amber-100 text-xs font-bold text-amber-900 dark:border-amber-700 dark:bg-amber-950/70 dark:text-amber-200">
                                                {idx + 1}
                                            </div>
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-primary font-mono text-sm font-bold">{item.no_antrian}</span>
                                                    <span className="text-foreground truncate text-sm font-medium">
                                                        {item.pasien?.nama ?? 'Pasien'}
                                                    </span>
                                                </div>
                                                <div className="text-muted-foreground mt-0.5 flex items-center gap-2 text-xs">
                                                    {item.pasien?.no_rm && <span>RM: {item.pasien.no_rm}</span>}
                                                    {item.keluhan && (
                                                        <>
                                                            <span>•</span>
                                                            <span className="max-w-[180px] truncate">{item.keluhan}</span>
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
                                            className="border-primary/40 hover:bg-primary/10 text-primary shrink-0 gap-1 text-xs font-medium"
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
                    <div className="bg-card border-border flex flex-col justify-between overflow-hidden rounded-xl border shadow-xs lg:col-span-7">
                        <div className="border-border bg-secondary/50 flex items-center justify-between border-b p-4">
                            <div className="flex items-center gap-2">
                                <div className="bg-primary size-2.5 animate-ping rounded-full" />
                                <h2 className="text-foreground text-sm font-semibold">Pasien Sedang Dipanggil di Display</h2>
                            </div>
                            {antrianDipanggil && (
                                <span className="bg-primary/15 text-primary border-primary/30 rounded-full border px-2 py-0.5 text-xs font-semibold">
                                    Status: Dipanggil
                                </span>
                            )}
                        </div>

                        <div className="flex flex-1 flex-col items-center justify-center p-6 text-center md:p-8">
                            {antrianDipanggil ? (
                                <div className="w-full max-w-lg space-y-5">
                                    <div className="bg-primary/15 border-primary/30 text-primary inline-block rounded-full border px-3 py-1 text-xs font-bold tracking-wider uppercase">
                                        Nomor Antrian
                                    </div>

                                    {/* Gigantic Queue Number */}
                                    <div className="text-primary font-mono text-6xl font-black tracking-tight drop-shadow-xs md:text-8xl">
                                        {antrianDipanggil.no_antrian}
                                    </div>

                                    <div>
                                        <h3 className="text-foreground text-2xl font-bold">{antrianDipanggil.pasien?.nama ?? 'Nama Pasien'}</h3>
                                        {antrianDipanggil.pasien?.no_rm && (
                                            <p className="text-muted-foreground mt-1 font-mono text-sm">
                                                No. Rekam Medis: {antrianDipanggil.pasien.no_rm}
                                            </p>
                                        )}
                                    </div>

                                    {antrianDipanggil.keluhan && (
                                        <div className="bg-secondary/40 border-border rounded-xl border p-3.5 text-left text-xs md:text-sm">
                                            <span className="text-foreground mb-0.5 block font-semibold">Keluhan Utama:</span>
                                            <p className="text-muted-foreground">{antrianDipanggil.keluhan}</p>
                                        </div>
                                    )}

                                    {/* Doctor Calling Actions */}
                                    <div className="grid grid-cols-1 gap-2.5 pt-2 sm:grid-cols-3">
                                        <Button
                                            variant="outline"
                                            onClick={() => handleAction(antrianDipanggil.id, 'panggil')}
                                            disabled={actionLoading !== null}
                                            className="border-primary/40 hover:bg-primary/10 text-primary gap-1.5 py-5 text-xs"
                                        >
                                            <RotateCcw className="size-4" />
                                            Panggil Ulang
                                        </Button>

                                        <Button
                                            variant="outline"
                                            onClick={() => handleAction(antrianDipanggil.id, 'lewati')}
                                            disabled={actionLoading !== null}
                                            className="gap-1.5 border-rose-300 py-5 text-xs text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-300"
                                        >
                                            <FastForward className="size-4" />
                                            Lewati Pasien
                                        </Button>

                                        <Button
                                            onClick={() => handleAction(antrianDipanggil.id, 'mulai-periksa')}
                                            disabled={actionLoading !== null}
                                            className="bg-primary hover:bg-primary/90 text-primary-foreground gap-1.5 py-5 text-xs font-semibold shadow-sm"
                                        >
                                            <CheckCircle2 className="size-4" />
                                            Mulai Periksa
                                        </Button>
                                    </div>

                                    <div className="pt-2 text-center">
                                        <Button asChild variant="link" size="sm" className="text-primary gap-1 text-xs">
                                            <Link href={`/antrian-dokter/${antrianDipanggil.id}`}>
                                                Buka Halaman Detail Pasien / Resep / Tindakan
                                                <ExternalLink className="size-3" />
                                            </Link>
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <div className="text-muted-foreground flex flex-col items-center py-12">
                                    <div className="bg-muted mb-3 flex size-16 items-center justify-center rounded-full">
                                        <PhoneCall className="size-7 opacity-40" />
                                    </div>
                                    <h3 className="text-foreground text-base font-semibold">Belum Ada Panggilan Aktif</h3>
                                    <p className="text-muted-foreground mt-1 max-w-sm text-xs">
                                        Silakan klik tombol <span className="text-primary font-bold">"Panggil Berikutnya"</span> atau pilih tombol{' '}
                                        <span className="text-primary font-bold">"Panggil"</span> di daftar antrian menunggu di sebelah kiri.
                                    </p>
                                </div>
                            )}
                        </div>

                        <div className="bg-secondary/40 border-border text-muted-foreground flex items-center justify-between border-t p-3 text-xs">
                            <span>Status panggilan diperbarui otomatis di Layar Display Publik</span>
                            <span className="font-mono text-[11px]">Polling: 10s</span>
                        </div>
                    </div>
                </div>

                {/* Bottom Section: Today's Calling History (Riwayat Pasien Hari Ini) */}
                <div className="bg-card border-border overflow-hidden rounded-xl border shadow-xs">
                    <div className="border-border bg-secondary/50 flex items-center justify-between border-b p-4">
                        <h2 className="text-foreground flex items-center gap-2 text-sm font-semibold">
                            <Clock className="text-muted-foreground size-4" />
                            Riwayat Pasien Hari Ini (Diproses / Selesai / Dilewati)
                        </h2>
                        <span className="text-muted-foreground text-xs">Total {antrianRiwayat.length} Pasien</span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-secondary/50 text-muted-foreground border-border border-b font-semibold uppercase">
                                <tr>
                                    <th className="px-4 py-3">No. Antrian</th>
                                    <th className="px-4 py-3">Pasien</th>
                                    <th className="px-4 py-3">No. RM</th>
                                    <th className="px-4 py-3">Keluhan / Diagnosa</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-border/40 divide-y">
                                {antrianRiwayat.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="text-muted-foreground py-8 text-center">
                                            Belum ada riwayat pasien untuk hari ini.
                                        </td>
                                    </tr>
                                ) : (
                                    antrianRiwayat.map((item) => (
                                        <tr key={item.id} className="hover:bg-accent/40 transition-colors">
                                            <td className="text-primary px-4 py-3 font-mono font-bold">{item.no_antrian}</td>
                                            <td className="text-foreground px-4 py-3 font-medium">{item.pasien?.nama ?? '-'}</td>
                                            <td className="text-muted-foreground px-4 py-3 font-mono">{item.pasien?.no_rm ?? '-'}</td>
                                            <td className="text-muted-foreground max-w-xs truncate px-4 py-3">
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
                                                            className="border-primary/40 hover:bg-primary/10 text-primary h-7 gap-1 px-2 text-xs"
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
                                                            className="h-7 gap-1 border-emerald-300 px-2 text-xs text-emerald-700 hover:bg-emerald-50"
                                                        >
                                                            <CheckCircle2 className="size-3" />
                                                            Selesai
                                                        </Button>
                                                    )}

                                                    <Button asChild size="sm" variant="ghost" className="h-7 px-2 text-xs">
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
