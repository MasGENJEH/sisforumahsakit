import api from '@/lib/api';
import { type PasienTindakan, type PaginatedResponse } from '@/types/sirs';

const BASE = '/pasien-tindakan';

export const getAll = (page = 1): Promise<PaginatedResponse<PasienTindakan>> =>
    api.get(`${BASE}?page=${page}`);

export const getById = (id: number): Promise<PasienTindakan> =>
    api.get(`${BASE}/${id}`);

export const create = (
    data: Omit<PasienTindakan, 'id' | 'created_at' | 'updated_at' | 'pasien' | 'ruang_tindakan' | 'dokter'>,
): Promise<PasienTindakan> => api.post(BASE, data);

export const update = (
    id: number,
    data: Partial<Omit<PasienTindakan, 'id' | 'created_at' | 'updated_at' | 'pasien' | 'ruang_tindakan' | 'dokter'>>,
): Promise<PasienTindakan> => api.put(`${BASE}/${id}`, data);

export const destroy = (id: number): Promise<void> =>
    api.del(`${BASE}/${id}`);
