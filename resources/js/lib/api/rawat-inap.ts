import api from '@/lib/api';
import { type PendaftaranRawatInap, type PaginatedResponse } from '@/types/sirs';

const BASE = '/rawat-inap';

export const getAll = (page = 1): Promise<PaginatedResponse<PendaftaranRawatInap>> =>
    api.get(`${BASE}?page=${page}`);

export const getById = (id: number): Promise<PendaftaranRawatInap> =>
    api.get(`${BASE}/${id}`);

export const create = (
    data: Omit<PendaftaranRawatInap, 'id' | 'created_at' | 'updated_at' | 'pasien' | 'ruang_rawat_inap' | 'dokter'>,
): Promise<PendaftaranRawatInap> => api.post(BASE, data);

export const update = (
    id: number,
    data: Partial<Omit<PendaftaranRawatInap, 'id' | 'created_at' | 'updated_at' | 'pasien' | 'ruang_rawat_inap' | 'dokter'>>,
): Promise<PendaftaranRawatInap> => api.put(`${BASE}/${id}`, data);

export const destroy = (id: number): Promise<void> =>
    api.del(`${BASE}/${id}`);
