import { StatusBadge } from '@/components/shared/StatusBadge';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { formatDateTime } from '@/lib/utils';
import type { BreadcrumbItem, SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { AlertCircle, CheckCircle2, ChevronLeft } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

interface Pegawai {
    id: number;
    nama: string;
    jabatan: string;
}

interface ResepDetail {
    id: number;
    obat_id: number;
    jumlah: number;
    aturan_pakai: string;
    obat?: {
        nama_obat: string;
        kode_obat: string;
        kategori: string;
    };
}

interface PegawaiInfo {
    id: number;
    user_id?: number | null;
    nip: string;
    nama: string;
    jabatan: string;
    email?: string | null;
}

interface AntrianApotek {
    id: number;
    no_antrian_apotek: string;
    resep_id: number;
    pasien_id: number;
    pegawai_id?: number | null;
    pegawai?: PegawaiInfo | null;
    status: 'Menunggu Racik' | 'Diproses' | 'Siap Diambil' | 'Selesai';
    waktu_mulai?: string | null;
    waktu_selesai?: string | null;
    pasien?: {
        nama: string;
        no_rm: string;
        nik?: string;
    };
    resep?: {
        id: number;
        catatan_dokter?: string | null;
        antrian_dokter?: {
            dokter?: {
                nama: string;
            };
        };
    };
}

interface Props {
    id: number | string;
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Apotek & Farmasi', href: '#' },
    { title: 'Antrian Apotek', href: '/antrian-apotek' },
    { title: 'Proses Racik & Penyerahan', href: '#' },
];

export default function AntrianApotekDetail({ id }: Props) {
    const { auth } = usePage<SharedData>().props;
    const currentUser = auth?.user;

    const [loading, setLoading] = useState(true);
    const [antrian, setAntrian] = useState<AntrianApotek | null>(null);
    const [details, setDetails] = useState<ResepDetail[]>([]);

    const [status, setStatus] = useState<string>('Menunggu Racik');
    const [pegawai, setPegawai] = useState<PegawaiInfo | null>(null);
    const [waktuMulai, setWaktuMulai] = useState<string>('');
    const [waktuSelesai, setWaktuSelesai] = useState<string>('');
    const [submitting, setSubmitting] = useState(false);
    const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

    const csrfToken = () => (document.querySelector('meta[name=csrf-token]') as HTMLMetaElement)?.content ?? '';

    const toSqlDateTime = (val?: string | null): string | null => {
        if (!val) return null;
        if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(val)) return val;
        const d = new Date(val);
        if (Number.isNaN(d.getTime())) return null;
        const pad = (n: number) => String(n).padStart(2, '0');
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
    };

    const loadData = useCallback(async () => {
        try {
            const res = await fetch(`/api/antrian-apotek/${id}`);
            const data = await res.json();
            const item: AntrianApotek = data.data ?? data;
            setAntrian(item);
            setStatus(item.status);
            setPegawai(item.pegawai ?? null);
            setWaktuMulai(item.waktu_mulai ?? '');
            setWaktuSelesai(item.waktu_selesai ?? '');

            if (item.resep_id) {
                const detRes = await fetch(`/api/resep-detail?resep_id=${item.resep_id}`);
                const detJson = await detRes.json();
                setDetails(detJson.data ?? detJson);
            }
        } catch {
            setNotification({ type: 'error', message: 'Gagal memuat antrian apotek' });
        }
    }, [id]);

    useEffect(() => {
        setLoading(true);
        loadData().finally(() => setLoading(false));
    }, [loadData]);

    const handleStatusChange = (newStatus: string) => {
        setStatus(newStatus);

        // Otomatis berganti ke apoteker yang sedang login saat tahapan pengerjaan diubah.
        // currentUser.id = users.id, sedangkan antrian butuh pegawai.id (currentUser.pegawai_id).
        if (currentUser) {
            setPegawai((prev) => ({
                id: currentUser.pegawai_id ?? prev?.id ?? antrian?.pegawai_id ?? 0,
                user_id: currentUser.id,
                nip: currentUser.nip ?? '',
                nama: currentUser.nama,
                jabatan: (currentUser.jabatan || currentUser.role || 'Apoteker') as string,
                email: currentUser.email,
            }));
        }

        const nowIso = new Date().toISOString().slice(0, 19).replace('T', ' ');
        if (newStatus === 'Diproses' && !waktuMulai) {
            setWaktuMulai(nowIso);
        } else if (newStatus === 'Selesai' && !waktuSelesai) {
            setWaktuSelesai(nowIso);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!antrian) return;
        setSubmitting(true);
        setNotification(null);

        // Kirim pegawai.id milik user login (bukan users.id), atau pegawai yang
        // sudah tercatat pada antrian. Null berarti biarkan backend menentukan.
        const targetPegawaiId = currentUser?.pegawai_id ?? antrian.pegawai_id ?? (pegawai?.id ? pegawai.id : null);

        try {
            const res = await fetch(`/api/antrian-apotek/${antrian.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrfToken(),
                    Accept: 'application/json',
                },
                body: JSON.stringify({
                    no_antrian_apotek: antrian.no_antrian_apotek,
                    resep_id: antrian.resep_id,
                    pasien_id: antrian.pasien_id,
                    status,
                    waktu_mulai: toSqlDateTime(waktuMulai),
                    waktu_selesai: toSqlDateTime(waktuSelesai),
                    pegawai_id: targetPegawaiId,
                }),
            });

            if (res.ok) {
                setNotification({ type: 'success', message: 'Status penyiapan obat dan apoteker penanggung jawab berhasil diperbarui.' });
                loadData();
            } else {
                const err = await res.json();
                setNotification({ type: 'error', message: err.message ?? 'Gagal memperbarui antrian apotek' });
            }
        } catch {
            setNotification({ type: 'error', message: 'Gagal terhubung ke server' });
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Proses Antrian Apotek" />
                <div className="p-6">
                    <div className="bg-muted mb-6 h-8 w-52 animate-pulse rounded" />
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
                        <div className="bg-card border-border h-96 animate-pulse rounded-lg border md:col-span-7" />
                        <div className="bg-card border-border h-80 animate-pulse rounded-lg border md:col-span-5" />
                    </div>
                </div>
            </AppLayout>
        );
    }

    if (!antrian) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Antrian Tidak Ditemukan" />
                <div className="p-6 py-16 text-center">
                    <p className="text-muted-foreground mb-4">Antrian apotek tidak ditemukan.</p>
                    <Link href="/antrian-apotek">
                        <Button variant="outline">Kembali ke Antrian Apotek</Button>
                    </Link>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Proses Antrian ${antrian.no_antrian_apotek}`} />
            <div className="p-6">
                <div className="mb-6 flex items-center gap-3">
                    <Link href="/antrian-apotek">
                        <Button variant="ghost" size="sm" aria-label="Kembali ke antrian apotek">
                            <ChevronLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div className="flex items-center gap-3">
                        <h1 className="text-foreground text-xl font-semibold">Antrian Farmasi: {antrian.no_antrian_apotek}</h1>
                        <StatusBadge status={antrian.status} />
                    </div>
                </div>

                {notification && (
                    <div
                        className={`mb-6 flex items-start gap-2.5 rounded-md p-3.5 text-sm ${
                            notification.type === 'success'
                                ? 'text-primary/90 border border-teal-200 bg-teal-50 dark:border-[#00818A]/50 dark:bg-[#00818A]/20 dark:text-[#DBEDF3]'
                                : 'border border-red-200 bg-red-50 text-red-700'
                        }`}
                    >
                        {notification.type === 'success' ? (
                            <CheckCircle2 className="text-primary mt-0.5 h-4 w-4 shrink-0" />
                        ) : (
                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                        )}
                        <span>{notification.message}</span>
                    </div>
                )}

                <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-12">
                    {/* Kolom Kiri: Rincian Resep & Terapi */}
                    <div className="space-y-6 md:col-span-7">
                        <div className="bg-card border-border rounded-lg border p-6 shadow-xs">
                            <div className="border-border/60 mb-4 flex items-center justify-between border-b pb-4">
                                <div>
                                    <h2 className="text-foreground text-base font-semibold">Resep Medis Pasien</h2>
                                    <p className="text-muted-foreground text-xs">No. Resep: RSP-{String(antrian.resep_id).padStart(4, '0')}</p>
                                </div>
                                <div className="text-right">
                                    <span className="text-muted-foreground block text-xs">Nama Pasien:</span>
                                    <span className="text-foreground text-sm font-semibold">
                                        {antrian.pasien?.nama ?? `Pasien #${antrian.pasien_id}`}
                                    </span>
                                    {antrian.pasien?.no_rm && (
                                        <span className="text-muted-foreground block font-mono text-xs">{antrian.pasien.no_rm}</span>
                                    )}
                                </div>
                            </div>

                            {antrian.resep?.catatan_dokter && (
                                <div className="mb-5 rounded border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                                    <strong className="mb-0.5 block">Catatan Khusus Dokter:</strong>
                                    {antrian.resep.catatan_dokter}
                                </div>
                            )}

                            <div>
                                <span className="text-muted-foreground mb-3 block text-xs font-semibold tracking-wider uppercase">
                                    Daftar Obat yang Harus Disiapkan
                                </span>
                                <div className="border-border bg-card overflow-hidden rounded-md border">
                                    <table className="w-full text-sm">
                                        <thead className="bg-secondary/60 border-border text-muted-foreground border-b text-xs font-medium">
                                            <tr>
                                                <th className="px-4 py-2.5 text-left">Kode</th>
                                                <th className="px-4 py-2.5 text-left">Nama Obat</th>
                                                <th className="px-4 py-2.5 text-center">Jumlah</th>
                                                <th className="px-4 py-2.5 text-left">Aturan Pakai</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-border/40 divide-y">
                                            {details.length === 0 ? (
                                                <tr>
                                                    <td colSpan={4} className="text-muted-foreground px-4 py-8 text-center text-xs">
                                                        Tidak ada item obat tercatat pada resep ini.
                                                    </td>
                                                </tr>
                                            ) : (
                                                details.map((d) => (
                                                    <tr key={d.id} className="hover:bg-secondary/50 dark:hover:bg-accent/40">
                                                        <td className="text-muted-foreground px-4 py-2.5 font-mono text-xs">
                                                            {d.obat?.kode_obat ?? '-'}
                                                        </td>
                                                        <td className="text-foreground px-4 py-2.5 font-medium">
                                                            {d.obat?.nama_obat ?? `Obat #${d.obat_id}`}
                                                        </td>
                                                        <td className="text-foreground px-4 py-2.5 text-center font-bold">{d.jumlah}</td>
                                                        <td className="text-foreground/90 px-4 py-2.5 text-xs">{d.aturan_pakai}</td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Kolom Kanan: Pengendali Status Racik */}
                    <div className="space-y-6 md:col-span-5">
                        <form onSubmit={handleSave} className="bg-card border-border space-y-5 rounded-lg border p-6 shadow-xs">
                            <div>
                                <h2 className="text-foreground text-base font-semibold">Proses Dispensing Farmasi</h2>
                                <p className="text-muted-foreground mt-0.5 text-xs">
                                    Perbarui tahapan pengerjaan obat dan apoteker yang bertanggung jawab
                                </p>
                            </div>

                            {/* Status */}
                            <div>
                                <div className="mb-1.5 flex items-center justify-between">
                                    <label className="text-foreground block text-sm font-medium">
                                        Tahapan Pengerjaan <span className="text-red-500">*</span>
                                    </label>
                                    <StatusBadge status={status} />
                                </div>
                                <select
                                    value={status}
                                    onChange={(e) => handleStatusChange(e.target.value)}
                                    className="border-border dark:bg-card dark:text-foreground text-foreground bg-card dark:border-border focus:ring-primary/30 w-full rounded-md border px-3 py-2 text-sm focus:ring-2 focus:outline-none"
                                >
                                    <option value="Menunggu Racik">Menunggu Racik</option>
                                    <option value="Diproses">Diproses (Sedang Diracik)</option>
                                    <option value="Siap Diambil">Siap Diambil (Telah Selesai Diracik)</option>
                                    <option value="Selesai">Selesai (Sudah Diserahkan ke Pasien)</option>
                                </select>
                            </div>

                            {/* Apoteker Penanggung Jawab */}
                            <div>
                                <label className="text-foreground mb-1 block text-sm font-medium">Apoteker Penanggung Jawab</label>
                                <div className="border-border dark:bg-card dark:text-foreground text-foreground bg-secondary/50 dark:bg-muted/50 w-full rounded-md border px-3 py-2 text-sm">
                                    <div className="flex items-center justify-between">
                                        <span className="font-medium">{pegawai?.nama || 'Belum ditetapkan'}</span>
                                        {currentUser && pegawai?.user_id === currentUser.id && (
                                            <span className="text-primary/90 rounded bg-teal-100 px-2 py-0.5 font-mono text-[11px] dark:bg-[#00818A]/30 dark:text-[#DBEDF3]">
                                                Anda (Sedang Login)
                                            </span>
                                        )}
                                    </div>
                                    {pegawai?.jabatan && (
                                        <span className="text-muted-foreground mt-1 block font-mono text-xs">Jabatan: {pegawai.jabatan}</span>
                                    )}
                                </div>
                                <p className="text-muted-foreground mt-1 text-xs">
                                    Otomatis berganti ke akun Anda ({currentUser?.nama ?? 'user login'}) saat tahapan pengerjaan diubah.
                                </p>
                            </div>

                            {/* Timestamp Tracking */}
                            <div className="border-border/60 space-y-3 border-t pt-2">
                                <span className="text-muted-foreground block text-xs font-semibold tracking-wider uppercase">Pencatatan Waktu</span>

                                <div>
                                    <label className="text-muted-foreground mb-1 block text-xs">Waktu Resep Masuk:</label>
                                    <div className="text-foreground bg-secondary/50 border-border rounded border px-3 py-2 font-mono text-sm">
                                        {waktuMulai ? formatDateTime(waktuMulai) : 'Belum dimulai'}
                                    </div>
                                </div>

                                <div>
                                    <label className="text-muted-foreground mb-1 block text-xs">Waktu Selesai Penyerahan:</label>
                                    <div className="text-foreground bg-secondary/50 border-border rounded border px-3 py-2 font-mono text-sm">
                                        {waktuSelesai ? formatDateTime(waktuSelesai) : 'Belum selesai'}
                                    </div>
                                </div>
                            </div>

                            <div className="pt-2">
                                <Button type="submit" disabled={submitting} className="w-full">
                                    {submitting ? 'Menyimpan...' : 'Simpan Status Farmasi'}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
