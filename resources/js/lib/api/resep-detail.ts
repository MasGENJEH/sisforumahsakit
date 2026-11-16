import api from '@/lib/api';
import { type ResepDetail, type PaginatedResponse } from '@/types/sirs';

const BASE = '/resep-detail';

export const getAll = (page = 1): Promise<PaginatedResponse<ResepDetail>> =>
    api.get(`${BASE}?page=${page}`);

export const getById = (id: number): Promise<ResepDetail> =>
    api.get(`${BASE}/${id}`);

export const create = (
    data: Omit<ResepDetail, 'id' | 'created_at' | 'updated_at' | 'obat'>,
): Promise<ResepDetail> => api.post(BASE, data);

export const update = (
    id: number,
    data: Partial<Omit<ResepDetail, 'id' | 'created_at' | 'updated_at' | 'obat'>>,
): Promise<ResepDetail> => api.put(`${BASE}/${id}`, data);

export const destroy = (id: number): Promise<void> =>
    api.del(`${BASE}/${id}`);
