import { useState, useEffect, useCallback, useRef } from 'react';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChevronLeft, Plus, Trash2, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { SearchableSelect } from '@/components/shared/SearchableSelect';
import { formatDate } from '@/lib/utils';
import type { BreadcrumbItem } from '@/types';

interface Pasien {
  id: number;
  no_rm: string;
  nama: string;
  nik?: string;
  tanggal_lahir?: string;
  jenis_kelamin?: string;
}

interface Dokter {
  id: number;
  nama: string;
  sip?: string;
}

interface AntrianDokter {
  id: number;
  no_antrian: string;
  pasien_id: number;
  dokter_id: number;
  tanggal_kunjungan: string;
  keluhan: string;
  diagnosa?: string | null;
  status: 'Menunggu' | 'Dipanggil' | 'Selesai' | 'Batal';
  pasien?: Pasien;
  dokter?: Dokter;
}

interface Obat {
  id: number;
  kode_obat: string;
  nama_obat: string;
  stok: number;
}

interface ResepDetail {
  id: number;
  resep_id: number;
  obat_id: number;
  jumlah: number;
  aturan_pakai: string;
  obat?: Obat;
}

interface ResepObat {
  id: number;
  antrian_dokter_id: number;
  catatan_dokter?: string | null;
  resep_details?: ResepDetail[];
}

interface Props {
  id: number | string;
}

const breadcrumbs: BreadcrumbItem[] = [
  { title: 'Rawat Jalan', href: '#' },
  { title: 'Antrian Dokter', href: '/antrian-dokter' },
  { title: 'Pemeriksaan Klinis', href: '#' },
];

export default function AntrianDokterDetail({ id }: Props) {
  const [loading, setLoading] = useState(true);
  const [antrian, setAntrian] = useState<AntrianDokter | null>(null);
  const [diagnosa, setDiagnosa] = useState('');
  const [status, setStatus] = useState<string>('Menunggu');
  const [updatingDiagnosa, setUpdatingDiagnosa] = useState(false);

  // Resep State
  const [resep, setResep] = useState<ResepObat | null>(null);
  const [resepDetails, setResepDetails] = useState<ResepDetail[]>([]);
  const [catatanResep, setCatatanResep] = useState('');
  const [creatingResep, setCreatingResep] = useState(false);
  const [sendingApotek, setSendingApotek] = useState(false);
  const [apotekSuccess, setApotekSuccess] = useState(false);

  // Add Item to Resep
  const [obatList, setObatList] = useState<Obat[]>([]);
  const [selectedObatId, setSelectedObatId] = useState('');
  const [jumlahObat, setJumlahObat] = useState('1');
  const [aturanPakai, setAturanPakai] = useState('');
  const [addingItem, setAddingItem] = useState(false);

  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Guards against stale resep-detail refreshes overwriting newer state.
  const resepRequestId = useRef(0);

  const csrfToken = () => (document.querySelector('meta[name=csrf-token]') as HTMLMetaElement)?.content ?? '';

  const loadAntrian = useCallback(async () => {
    try {
      const res = await fetch(`/api/antrian-dokter/${id}`);
      const data = await res.json();
      const item: AntrianDokter = data.data ?? data;
      setAntrian(item);
      setDiagnosa(item.diagnosa ?? '');
      setStatus(item.status);
    } catch {
      setNotification({ type: 'error', message: 'Gagal memuat antrian' });
    }
  }, [id]);

  const loadResep = useCallback(async () => {
    const requestId = ++resepRequestId.current;
    try {
      // Find resep for this antrian
      const res = await fetch(`/api/resep-obat?antrian_dokter_id=${id}`);
      if (requestId !== resepRequestId.current) return;
      const data = await res.json();
      if (requestId !== resepRequestId.current) return;
      const list: ResepObat[] = data.data ?? data;
      const found = list.find((r) => Number(r.antrian_dokter_id) === Number(id));
      if (found) {
        setResep(found);
        setCatatanResep(found.catatan_dokter ?? '');

        // Fetch details
        const detRes = await fetch(`/api/resep-detail?resep_id=${found.id}`);
        if (requestId !== resepRequestId.current) return;
        const detData = await detRes.json();
        if (requestId !== resepRequestId.current) return;
        setResepDetails(detData.data ?? detData);
      } else if (requestId === resepRequestId.current) {
        setResep(null);
        setCatatanResep('');
        setResepDetails([]);
      }
    } catch {
      // Resep is optional; surface the error without blocking the UI
      if (requestId === resepRequestId.current) {
        setNotification({ type: 'error', message: 'Gagal memuat resep obat.' });
      }
    }
  }, [id]);

  const loadObat = useCallback(async () => {
    try {
      const r = await fetch('/api/obat?per_page=500', {
        headers: { Accept: 'application/json' },
      });
      if (!r.ok) return;
      const res = await r.json();
      const firstPage = Array.isArray(res.data) ? res.data : [];
      const lastPage = Number(res.meta?.last_page ?? 1);

      if (lastPage <= 1) {
        setObatList(firstPage);
        return;
      }

      const restPages = await Promise.all(
        Array.from({ length: lastPage - 1 }, (_, idx) =>
          fetch(`/api/obat?per_page=500&page=${idx + 2}`, {
            headers: { Accept: 'application/json' },
          })
            .then((resp) => (resp.ok ? resp.json() : { data: [] }))
            .then((json) => (Array.isArray(json.data) ? json.data : [])),
        ),
      );

      setObatList([...firstPage, ...restPages.flat()]);
    } catch {
      //
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    Promise.all([loadAntrian(), loadResep(), loadObat()])
      .finally(() => setLoading(false));
  }, [loadAntrian, loadResep, loadObat]);

  const handleUpdateDiagnosa = async () => {
    if (!antrian) return;
    setUpdatingDiagnosa(true);
    setNotification(null);
    try {
      const res = await fetch(`/api/antrian-dokter/${antrian.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': csrfToken(),
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          no_antrian: antrian.no_antrian,
          pasien_id: antrian.pasien_id,
          dokter_id: antrian.dokter_id,
          tanggal_kunjungan: antrian.tanggal_kunjungan,
          keluhan: antrian.keluhan,
          diagnosa,
          status,
        }),
      });

      if (res.ok) {
        const json = await res.json();
        const updated: AntrianDokter = json.data ?? json;
        setAntrian((prev) => (prev ? { ...prev, ...updated, status: updated.status ?? (status as 'Menunggu' | 'Dipanggil' | 'Selesai' | 'Batal') } : updated));
        setStatus(updated.status ?? status);
        setDiagnosa(updated.diagnosa ?? diagnosa);
        setNotification({ type: 'success', message: 'Hasil pemeriksaan dan status berhasil diperbarui.' });
        loadAntrian();
      } else {
        const err = await res.json().catch(() => ({}));
        setNotification({ type: 'error', message: err.message ?? 'Gagal memperbarui status pemeriksaan.' });
      }
    } catch {
      setNotification({ type: 'error', message: 'Gagal terhubung ke server.' });
    } finally {
      setUpdatingDiagnosa(false);
    }
  };

  const handleCreateResep = async () => {
    if (!antrian) return;
    setCreatingResep(true);
    setNotification(null);
    try {
      const res = await fetch('/api/resep-obat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': csrfToken(),
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          antrian_dokter_id: antrian.id,
          catatan_dokter: catatanResep,
        }),
      });

      if (res.ok) {
        const json = await res.json();
        const created: ResepObat = json.data ?? json;
        setResep(created);
        setNotification({ type: 'success', message: 'Resep obat berhasil dibuat. Silakan tambahkan obat.' });
      } else {
        const err = await res.json();
        setNotification({ type: 'error', message: err.message ?? 'Gagal membuat resep obat.' });
      }
    } catch {
      setNotification({ type: 'error', message: 'Gagal terhubung ke server.' });
    } finally {
      setCreatingResep(false);
    }
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resep || !selectedObatId || !aturanPakai) return;
    setAddingItem(true);
    try {
      const res = await fetch('/api/resep-detail', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': csrfToken(),
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          resep_id: resep.id,
          obat_id: Number(selectedObatId),
          jumlah: Number(jumlahObat),
          aturan_pakai: aturanPakai,
        }),
      });

      if (res.ok) {
        setSelectedObatId('');
        setJumlahObat('1');
        setAturanPakai('');
        await loadResep();
      } else {
        const err = await res.json();
        setNotification({ type: 'error', message: err.message ?? 'Gagal menambahkan obat ke resep.' });
      }
    } catch {
      setNotification({ type: 'error', message: 'Gagal terhubung ke server.' });
    } finally {
      setAddingItem(false);
    }
  };

  const handleDeleteItem = async (itemId: number) => {
    try {
      const res = await fetch(`/api/resep-detail/${itemId}`, {
        method: 'DELETE',
        headers: { 'X-CSRF-TOKEN': csrfToken() },
      });
      if (res.ok) {
        await loadResep();
      }
    } catch {
      //
    }
  };

  const handleSendToApotek = async () => {
    if (!antrian || !resep) return;
    setSendingApotek(true);
    setNotification(null);
    try {
      const noAntrianApotek = 'F' + antrian.no_antrian.replace(/^\D+/g, '');
      const res = await fetch('/api/antrian-apotek', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': csrfToken(),
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          no_antrian_apotek: noAntrianApotek,
          resep_id: resep.id,
          pasien_id: antrian.pasien_id,
          status: 'Menunggu Racik',
        }),
      });

      if (res.ok) {
        setApotekSuccess(true);
        await loadObat();
        setNotification({
          type: 'success',
          message: `Resep telah berhasil dikirim ke Apotek dengan No. Antrian Farmasi: ${noAntrianApotek}.`,
        });
      } else {
        const err = await res.json().catch(() => ({}));
        const firstValidationError = err.errors
          ? Object.values(err.errors).flat()[0]
          : undefined;
        setNotification({
          type: 'error',
          message: (firstValidationError as string) ?? err.message ?? 'Resep mungkin sudah dikirim ke apotek sebelumnya.',
        });
      }
    } catch {
      setNotification({ type: 'error', message: 'Gagal mengirim resep ke apotek.' });
    } finally {
      setSendingApotek(false);
    }
  };

  if (loading) {
    return (
      <AppLayout breadcrumbs={breadcrumbs}>
        <Head title="Pemeriksaan Pasien" />
        <div className="p-6">
          <div className="h-8 w-60 bg-muted rounded animate-pulse mb-6" />
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-4 h-64 bg-card border border-border rounded-lg animate-pulse" />
            <div className="md:col-span-8 h-96 bg-card border border-border rounded-lg animate-pulse" />
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!antrian) {
    return (
      <AppLayout breadcrumbs={breadcrumbs}>
        <Head title="Antrian Tidak Ditemukan" />
        <div className="p-6 text-center py-16">
          <p className="text-muted-foreground mb-4">Data antrian tidak ditemukan atau telah dihapus.</p>
          <Link href="/antrian-dokter">
            <Button variant="outline">Kembali ke Antrian</Button>
          </Link>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout breadcrumbs={breadcrumbs}>
      <Head title={`Pemeriksaan Antrian ${antrian.no_antrian}`} />
      <div className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/antrian-dokter">
            <Button variant="ghost" size="sm" aria-label="Kembali ke antrian dokter">
              <ChevronLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-semibold text-foreground">
              Pemeriksaan Pasien ({antrian.no_antrian})
            </h1>
            <StatusBadge status={antrian.status} />
          </div>
        </div>

        {notification && (
          <div
            className={`p-3.5 rounded-md mb-6 flex items-start gap-2.5 text-sm ${notification.type === 'success'
                ? 'bg-teal-50 text-primary/90 border border-teal-200 dark:bg-[#00818A]/20 dark:text-[#DBEDF3] dark:border-[#00818A]/50'
                : 'bg-red-50 text-red-700 border border-red-200'
              }`}
          >
            {notification.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-primary" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
            )}
            <span>{notification.message}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Left Column: Info Pasien & Dokter */}
          <div className="md:col-span-4 space-y-4">
            <div className="bg-card border border-border rounded-lg shadow-xs p-5">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">
                Informasi Pasien
              </h2>
              <div className="space-y-3 text-sm">
                <div>
                  <span className="text-xs text-muted-foreground block">Nama Pasien:</span>
                  <span className="font-semibold text-foreground">{antrian.pasien?.nama ?? '-'}</span>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground block">Nomor Rekam Medis:</span>
                  <span className="font-mono font-medium text-foreground">{antrian.pasien?.no_rm ?? '-'}</span>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground block">Dokter Pemeriksa:</span>
                  <span className="font-medium text-foreground">{antrian.dokter?.nama ?? '-'}</span>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground block">Tanggal Kunjungan:</span>
                  <span className="text-foreground">{formatDate(antrian.tanggal_kunjungan)}</span>
                </div>
                <div className="pt-2 border-t border-border/60">
                  <span className="text-xs text-muted-foreground block mb-1">Keluhan Awal:</span>
                  <p className="text-foreground/90 bg-secondary/40 p-2.5 rounded border border-border text-xs leading-relaxed">
                    {antrian.keluhan}
                  </p>
                </div>
              </div>
            </div>

            {/* Status Control Card */}
            <div className="bg-card border border-border rounded-lg shadow-xs p-5">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                Update Status Antrian
                
              </h2>
              <div className="space-y-3">
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full border border-border dark:bg-card dark:text-foreground rounded-md px-3 py-2 text-sm text-foreground bg-card dark:border-border focus:outline-none focus:ring-2 focus:ring-primary/30"
                >
                  <option value="Menunggu">Menunggu</option>
                  <option value="Dipanggil">Dipanggil</option>
                  <option value="Selesai">Selesai</option>
                  <option value="Batal">Batal</option>
                </select>
                <Button
                  onClick={handleUpdateDiagnosa}
                  disabled={updatingDiagnosa}
                  className="w-full"
                >
                  {updatingDiagnosa ? 'Menyimpan...' : 'Simpan Status & Diagnosa'}
                </Button>
              </div>
            </div>
          </div>

          {/* Right Column: Diagnosa & Resep Obat */}
          <div className="md:col-span-8 space-y-6">
            {/* Form Diagnosa */}
            <div className="bg-card border border-border rounded-lg shadow-xs p-6">
              <h2 className="text-base font-semibold text-foreground mb-1">
                Catatan Diagnosa Dokter
              </h2>
              <p className="text-xs text-muted-foreground mb-4">
                Catat hasil pemeriksaan fisik, anamnesa lanjut, dan diagnosa klinis
              </p>
              <textarea
                value={diagnosa}
                onChange={(e) => setDiagnosa(e.target.value)}
                rows={4}
                placeholder="Tuliskan diagnosa pasien, temuan klinis, atau rencana terapi..."
                className="w-full border border-border rounded-md px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground dark:placeholder:text-muted-foreground dark:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none"
              />
            </div>

            {/* Seksi Resep Obat */}
            <div className="bg-card border border-border rounded-lg shadow-xs p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                <div>
                  <h2 className="text-base font-semibold text-foreground">
                    Resep & Peresepan Obat (E-Prescription)
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Susun obat terapi untuk diserahkan ke instalasi farmasi / apotek
                  </p>
                </div>

                {!resep ? (
                  <Button
                    onClick={handleCreateResep}
                    disabled={creatingResep}
                    variant="outline"
                    className="gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    {creatingResep ? 'Menyiapkan...' : 'Buat Lembar Resep'}
                  </Button>
                ) : (
                  <Button
                    onClick={handleSendToApotek}
                    disabled={sendingApotek || apotekSuccess || resepDetails.length === 0}
                    className="gap-1.5 bg-teal-700 hover:bg-teal-800"
                  >
                    <Send className="w-4 h-4" />
                    {sendingApotek
                      ? 'Mengirim...'
                      : apotekSuccess
                        ? 'Terkirim ke Apotek'
                        : 'Kirim ke Apotek'}
                  </Button>
                )}
              </div>

              {!resep ? (
                <div className="p-8 text-center border border-dashed border-border rounded-md text-muted-foreground text-sm">
                  Belum ada lembar resep untuk antrian ini. Klik tombol di atas untuk membuka resep baru.
                </div>
              ) : (
                <div className="space-y-5">
                  {/* Tambah Item Obat Form */}
                  <form onSubmit={handleAddItem} className="bg-secondary/50 p-4 rounded-md border border-border space-y-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground block">
                      Tambah Obat ke Resep
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                      <div className="sm:col-span-5">
                        <SearchableSelect
                          value={selectedObatId}
                          onChange={(val) => setSelectedObatId(val)}
                          placeholder="Pilih Obat..."
                          searchPlaceholder="Ketik nama atau kode obat..."
                          options={obatList.map((ob) => ({
                            value: ob.id,
                            label: ob.nama_obat,
                            sublabel: `${ob.kode_obat} · Stok: ${ob.stok}`,
                          }))}
                          required
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <Input
                          type="number"
                          min={1}
                          value={jumlahObat}
                          onChange={(e) => setJumlahObat(e.target.value)}
                          placeholder="Jumlah"
                          className="h-9 text-sm"
                          required
                        />
                      </div>
                      <div className="sm:col-span-4">
                        <Input
                          value={aturanPakai}
                          onChange={(e) => setAturanPakai(e.target.value)}
                          placeholder="Aturan (3x1 sesudah makan)"
                          className="h-9 text-sm"
                          required
                        />
                      </div>
                      <div className="sm:col-span-1">
                        <Button
                          type="submit"
                          size="sm"
                          disabled={addingItem}
                          className="w-full h-9 p-0"
                          aria-label="Tambahkan obat"
                        >
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </form>

                  {/* Tabel Item Resep */}
                  <div className="border border-border bg-card rounded-md overflow-hidden">
                    <table className="w-full text-sm">
                      <thead className="bg-secondary/60 border-b border-border text-xs font-medium text-muted-foreground">
                        <tr>
                          <th className="px-4 py-2.5 text-left">Nama Obat</th>
                          <th className="px-4 py-2.5 text-center">Jumlah</th>
                          <th className="px-4 py-2.5 text-left">Aturan Pakai</th>
                          <th className="px-4 py-2.5 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/40">
                        {resepDetails.length === 0 ? (
                          <tr>
                            <td colSpan={4} className="px-4 py-6 text-center text-muted-foreground text-xs">
                              Belum ada obat yang dimasukkan ke resep ini.
                            </td>
                          </tr>
                        ) : (
                          resepDetails.map((item) => (
                            <tr key={item.id} className="hover:bg-secondary/50 dark:hover:bg-accent/40">
                              <td className="px-4 py-2.5 font-medium text-foreground">
                                {item.obat?.nama_obat ?? `Obat #${item.obat_id}`}
                              </td>
                              <td className="px-4 py-2.5 text-center text-foreground font-semibold">
                                {item.jumlah}
                              </td>
                              <td className="px-4 py-2.5 text-muted-foreground text-xs">
                                {item.aturan_pakai}
                              </td>
                              <td className="px-4 py-2.5 text-right">
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleDeleteItem(item.id)}
                                  className="text-red-500 hover:text-red-700 h-7 w-7 p-0"
                                  aria-label="Hapus item obat"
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
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
