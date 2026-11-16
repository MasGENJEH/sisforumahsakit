import api from '@/lib/api';
import { type Pasien, type PaginatedResponse } from '@/types/sirs';

const BASE = '/pasien';

export const getAll = (page = 1): Promise<PaginatedResponse<Pasien>> =>
    api.get(`${BASE}?page=${page}`);

export const getById = (id: number): Promise<Pasien> =>
    api.get(`${BASE}/${id}`);

export const create = (data: Omit<Pasien, 'id' | 'created_at' | 'updated_at'>): Promise<Pasien> =>
    api.post(BASE, data);

export const update = (id: number, data: Partial<Omit<Pasien, 'id' | 'created_at' | 'updated_at'>>): Promise<Pasien> =>
    api.put(`${BASE}/${id}`, data);

export const destroy = (id: number): Promise<void> =>
    api.del(`${BASE}/${id}`);
