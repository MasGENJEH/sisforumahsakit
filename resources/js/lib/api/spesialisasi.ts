import api from '@/lib/api';
import { type Spesialisasi, type PaginatedResponse } from '@/types/sirs';

const BASE = '/spesialisasi';

export const getAll = (page = 1): Promise<PaginatedResponse<Spesialisasi>> =>
    api.get(`${BASE}?page=${page}`);

export const getById = (id: number): Promise<Spesialisasi> =>
    api.get(`${BASE}/${id}`);

export const create = (data: Omit<Spesialisasi, 'id' | 'created_at' | 'updated_at'>): Promise<Spesialisasi> =>
    api.post(BASE, data);

export const update = (id: number, data: Partial<Omit<Spesialisasi, 'id' | 'created_at' | 'updated_at'>>): Promise<Spesialisasi> =>
    api.put(`${BASE}/${id}`, data);

export const destroy = (id: number): Promise<void> =>
    api.del(`${BASE}/${id}`);
