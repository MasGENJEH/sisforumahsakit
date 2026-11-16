import api from '@/lib/api';
import { type AntrianApotek, type PaginatedResponse } from '@/types/sirs';

const BASE = '/antrian-apotek';

export const getAll = (page = 1): Promise<PaginatedResponse<AntrianApotek>> =>
    api.get(`${BASE}?page=${page}`);

export const getById = (id: number): Promise<AntrianApotek> =>
    api.get(`${BASE}/${id}`);

export const create = (
    data: Omit<AntrianApotek, 'id' | 'created_at' | 'updated_at' | 'resep_obat'>,
): Promise<AntrianApotek> => api.post(BASE, data);

export const update = (
    id: number,
    data: Partial<Omit<AntrianApotek, 'id' | 'created_at' | 'updated_at' | 'resep_obat'>>,
): Promise<AntrianApotek> => api.put(`${BASE}/${id}`, data);

export const destroy = (id: number): Promise<void> =>
    api.del(`${BASE}/${id}`);
