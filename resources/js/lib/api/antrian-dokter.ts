import api from '@/lib/api';
import { type AntrianDokter, type PaginatedResponse } from '@/types/sirs';

const BASE = '/antrian-dokter';

export const getAll = (page = 1): Promise<PaginatedResponse<AntrianDokter>> =>
    api.get(`${BASE}?page=${page}`);

export const getById = (id: number): Promise<AntrianDokter> =>
    api.get(`${BASE}/${id}`);

export const create = (
    data: Omit<AntrianDokter, 'id' | 'created_at' | 'updated_at' | 'pasien' | 'dokter'>,
): Promise<AntrianDokter> => api.post(BASE, data);

export const update = (
    id: number,
    data: Partial<Omit<AntrianDokter, 'id' | 'created_at' | 'updated_at' | 'pasien' | 'dokter'>>,
): Promise<AntrianDokter> => api.put(`${BASE}/${id}`, data);

export const destroy = (id: number): Promise<void> =>
    api.del(`${BASE}/${id}`);
