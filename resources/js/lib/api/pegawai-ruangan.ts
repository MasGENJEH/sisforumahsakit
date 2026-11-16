import api from '@/lib/api';
import { type PegawaiRuangan, type PaginatedResponse } from '@/types/sirs';

const BASE = '/pegawai-ruangan';

export const getAll = (page = 1): Promise<PaginatedResponse<PegawaiRuangan>> =>
    api.get(`${BASE}?page=${page}`);

export const getById = (id: number): Promise<PegawaiRuangan> =>
    api.get(`${BASE}/${id}`);

export const create = (
    data: Omit<PegawaiRuangan, 'id' | 'created_at' | 'updated_at' | 'pegawai' | 'ruang_rawat_inap'>,
): Promise<PegawaiRuangan> => api.post(BASE, data);

export const update = (
    id: number,
    data: Partial<Omit<PegawaiRuangan, 'id' | 'created_at' | 'updated_at' | 'pegawai' | 'ruang_rawat_inap'>>,
): Promise<PegawaiRuangan> => api.put(`${BASE}/${id}`, data);

export const destroy = (id: number): Promise<void> =>
    api.del(`${BASE}/${id}`);
