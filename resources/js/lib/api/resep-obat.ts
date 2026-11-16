import api from '@/lib/api';
import { type ResepObat, type PaginatedResponse } from '@/types/sirs';

const BASE = '/resep-obat';

export const getAll = (page = 1): Promise<PaginatedResponse<ResepObat>> =>
    api.get(`${BASE}?page=${page}`);

export const getById = (id: number): Promise<ResepObat> =>
    api.get(`${BASE}/${id}`);

export const create = (
    data: Omit<ResepObat, 'id' | 'created_at' | 'updated_at' | 'antrian_dokter' | 'pasien' | 'dokter' | 'details'>,
): Promise<ResepObat> => api.post(BASE, data);

export const update = (
    id: number,
    data: Partial<Omit<ResepObat, 'id' | 'created_at' | 'updated_at' | 'antrian_dokter' | 'pasien' | 'dokter' | 'details'>>,
): Promise<ResepObat> => api.put(`${BASE}/${id}`, data);

export const destroy = (id: number): Promise<void> =>
    api.del(`${BASE}/${id}`);
