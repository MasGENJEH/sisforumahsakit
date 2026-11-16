import api from '@/lib/api';
import { type Pegawai, type PaginatedResponse } from '@/types/sirs';

const BASE = '/pegawai';

export const getAll = (page = 1): Promise<PaginatedResponse<Pegawai>> =>
    api.get(`${BASE}?page=${page}`);

export const getById = (id: number): Promise<Pegawai> =>
    api.get(`${BASE}/${id}`);

export const create = (data: Omit<Pegawai, 'id' | 'created_at' | 'updated_at'>): Promise<Pegawai> =>
    api.post(BASE, data);

export const update = (id: number, data: Partial<Omit<Pegawai, 'id' | 'created_at' | 'updated_at'>>): Promise<Pegawai> =>
    api.put(`${BASE}/${id}`, data);

export const destroy = (id: number): Promise<void> =>
    api.del(`${BASE}/${id}`);
