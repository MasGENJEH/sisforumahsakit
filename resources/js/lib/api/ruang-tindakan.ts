import api from '@/lib/api';
import { type RuangTindakan, type PaginatedResponse } from '@/types/sirs';

const BASE = '/ruang-tindakan';

export const getAll = (page = 1): Promise<PaginatedResponse<RuangTindakan>> =>
    api.get(`${BASE}?page=${page}`);

export const getById = (id: number): Promise<RuangTindakan> =>
    api.get(`${BASE}/${id}`);

export const create = (
    data: Omit<RuangTindakan, 'id' | 'created_at' | 'updated_at'>,
): Promise<RuangTindakan> => api.post(BASE, data);

export const update = (
    id: number,
    data: Partial<Omit<RuangTindakan, 'id' | 'created_at' | 'updated_at'>>,
): Promise<RuangTindakan> => api.put(`${BASE}/${id}`, data);

export const destroy = (id: number): Promise<void> =>
    api.del(`${BASE}/${id}`);
