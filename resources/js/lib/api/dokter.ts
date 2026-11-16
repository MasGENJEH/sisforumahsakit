import api from '@/lib/api';
import { type Dokter, type PaginatedResponse } from '@/types/sirs';

const BASE = '/dokter';

export const getAll = (page = 1): Promise<PaginatedResponse<Dokter>> =>
    api.get(`${BASE}?page=${page}`);

export const getById = (id: number): Promise<Dokter> =>
    api.get(`${BASE}/${id}`);

export const create = (data: Omit<Dokter, 'id' | 'created_at' | 'updated_at' | 'spesialisasi'>): Promise<Dokter> =>
    api.post(BASE, data);

export const update = (id: number, data: Partial<Omit<Dokter, 'id' | 'created_at' | 'updated_at' | 'spesialisasi'>>): Promise<Dokter> =>
    api.put(`${BASE}/${id}`, data);

export const destroy = (id: number): Promise<void> =>
    api.del(`${BASE}/${id}`);
