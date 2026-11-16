import api from '@/lib/api';
import { type Obat, type PaginatedResponse } from '@/types/sirs';

const BASE = '/obat';

export const getAll = (page = 1): Promise<PaginatedResponse<Obat>> =>
    api.get(`${BASE}?page=${page}`);

export const getById = (id: number): Promise<Obat> =>
    api.get(`${BASE}/${id}`);

export const create = (data: Omit<Obat, 'id' | 'created_at' | 'updated_at'>): Promise<Obat> =>
    api.post(BASE, data);

export const update = (id: number, data: Partial<Omit<Obat, 'id' | 'created_at' | 'updated_at'>>): Promise<Obat> =>
    api.put(`${BASE}/${id}`, data);

export const destroy = (id: number): Promise<void> =>
    api.del(`${BASE}/${id}`);
