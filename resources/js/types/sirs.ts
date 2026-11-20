// ============================================================
// SIRS — Sistem Informasi Rumah Sakit — TypeScript Types
// ============================================================

export interface Spesialisasi {
    id: number;
    nama: string;
    created_at: string;
    updated_at: string;
}

export interface Dokter {
    id: number;
    nama: string;
    sip: string;
    spesialisasi_id: number;
    spesialisasi?: Spesialisasi;
    no_hp?: string | null;
    created_at: string;
    updated_at: string;
}

export interface Pasien {
    id: number;
    no_rm: string;
    nama: string;
    nik: string;
    tanggal_lahir: string;
    jenis_kelamin: 'L' | 'P';
    alamat?: string | null;
    no_hp?: string | null;
    created_at: string;
    updated_at: string;
}

export interface Pegawai {
    id: number;
    nip: string;
    nama: string;
    jabatan: string;
    no_hp?: string | null;
    created_at: string;
    updated_at: string;
}

export interface Obat {
    id: number;
    kode: string;
    nama: string;
    satuan: string;
    stok: number;
    harga: number;
    created_at: string;
    updated_at: string;
}

export type StatusAntrian =
    | 'Menunggu'
    | 'Dipanggil'
    | 'Diproses'
    | 'Selesai'
    | 'Dilewati'
    | 'Batal';

export interface AntrianDokter {
    id: number;
    pasien_id: number;
    dokter_id: number;
    tanggal: string;
    nomor_antrian: number;
    status: StatusAntrian;
    keluhan?: string | null;
    pasien?: Pasien;
    dokter?: Dokter;
    created_at: string;
    updated_at: string;
}

export interface ResepObat {
    id: number;
    antrian_dokter_id: number;
    pasien_id: number;
    dokter_id: number;
    tanggal: string;
    catatan?: string | null;
    antrian_dokter?: AntrianDokter;
    pasien?: Pasien;
    dokter?: Dokter;
    details?: ResepDetail[];
    created_at: string;
    updated_at: string;
}

export interface ResepDetail {
    id: number;
    resep_obat_id: number;
    obat_id: number;
    jumlah: number;
    aturan_pakai: string;
    obat?: Obat;
    created_at: string;
    updated_at: string;
}

export type StatusApotek =
    | 'Menunggu Racik'
    | 'Diproses'
    | 'Siap Diambil'
    | 'Selesai'
    | 'Batal';

export interface AntrianApotek {
    id: number;
    resep_obat_id: number;
    nomor_antrian: number;
    status: StatusApotek;
    resep_obat?: ResepObat;
    created_at: string;
    updated_at: string;
}

export type StatusRuangTindakan = 'Tersedia' | 'Digunakan' | 'Pemeliharaan';

export interface RuangTindakan {
    id: number;
    kode: string;
    nama: string;
    kapasitas: number;
    status: StatusRuangTindakan;
    created_at: string;
    updated_at: string;
}

export type StatusPasienTindakan = 'Menunggu' | 'Diproses' | 'Selesai' | 'Batal';

export interface PasienTindakan {
    id: number;
    pasien_id: number;
    ruang_tindakan_id: number;
    dokter_id: number;
    tanggal: string;
    tindakan: string;
    biaya: number;
    status: StatusPasienTindakan;
    catatan?: string | null;
    pasien?: Pasien;
    ruang_tindakan?: RuangTindakan;
    dokter?: Dokter;
    created_at: string;
    updated_at: string;
}

export type StatusRuangRawatInap = 'Tersedia' | 'Terisi' | 'Pemeliharaan';

export interface RuangRawatInap {
    id: number;
    kode: string;
    nama: string;
    kelas: string;
    kapasitas: number;
    terisi: number;
    tarif_per_hari: number;
    status: StatusRuangRawatInap;
    created_at: string;
    updated_at: string;
}

export interface PegawaiRuangan {
    id: number;
    pegawai_id: number;
    ruang_rawat_inap_id: number;
    shift: 'Pagi' | 'Siang' | 'Malam';
    tanggal: string;
    pegawai?: Pegawai;
    ruang_rawat_inap?: RuangRawatInap;
    created_at: string;
    updated_at: string;
}

export type StatusRawatInap = 'Dirawat' | 'Pulang' | 'Rujuk' | 'Meninggal';

export interface PendaftaranRawatInap {
    id: number;
    pasien_id: number;
    ruang_rawat_inap_id: number;
    dokter_id: number;
    tanggal_masuk: string;
    tanggal_keluar?: string | null;
    diagnosa?: string | null;
    status: StatusRawatInap;
    total_biaya?: number | null;
    pasien?: Pasien;
    ruang_rawat_inap?: RuangRawatInap;
    dokter?: Dokter;
    created_at: string;
    updated_at: string;
}

// ============================================================
// Generic / Utility Types
// ============================================================

export interface PaginatedResponse<T> {
    data: T[];
    meta: {
        current_page: number;
        from: number | null;
        last_page: number;
        per_page: number;
        to: number | null;
        total: number;
    };
    links: {
        first: string | null;
        last: string | null;
        prev: string | null;
        next: string | null;
    };
}

export interface ApiError {
    message: string;
    errors?: Record<string, string[]>;
    status?: number;
}
