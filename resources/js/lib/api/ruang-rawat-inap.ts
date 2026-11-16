import api from '@/lib/api';
import { type RuangRawatInap, type PaginatedResponse } from '@/types/sirs';

const BASE = '/ruang-rawat-inap';

export const getAll = (page = 1): Promise<PaginatedResponse<RuangRawatInap>> =>
    api.get(`${BASE}?page=${page}`);

export const getById = (id: number): Promise<RuangRawatInap> =>
    api.get(`${BASE}/${id}`);

export const create = (
    data: Omit<RuangRawatInap, 'id' | 'created_at' | 'updated_at'>,
): Promise<RuangRawatInap> => api.post(BASE, data);

export const update = (
    id: number,
    data: Partial<Omit<RuangRawatInap, 'id' | 'created_at' | 'updated_at'>>,
): Promise<RuangRawatInap> => api.put(`${BASE}/${id}`, data);

export const destroy = (id: number): Promise<void> =>
    api.del(`${BASE}/${id}`);
