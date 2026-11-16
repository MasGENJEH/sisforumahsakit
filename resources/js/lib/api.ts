import { type ApiError } from '@/types/sirs';

const BASE_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? '/api';

function csrfToken(): string {
    return (document.cookie.match(/XSRF-TOKEN=([^;]+)/) ?? [])[1]
        ? decodeURIComponent((document.cookie.match(/XSRF-TOKEN=([^;]+)/) ?? [])[1])
        : (document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content ?? '');
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
    const url = path.startsWith('http') ? path : `${BASE_URL}${path}`;

    const headers: HeadersInit = {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'X-CSRF-TOKEN': csrfToken(),
        'X-Requested-With': 'XMLHttpRequest',
    };

    const init: RequestInit = {
        method,
        headers,
        credentials: 'same-origin',
    };

    if (body !== undefined && method !== 'GET') {
        init.body = JSON.stringify(body);
    }

    const response = await fetch(url, init);

    if (response.status === 204) {
        return undefined as unknown as T;
    }

    let json: unknown;
    try {
        json = await response.json();
    } catch {
        if (!response.ok) {
            const err: ApiError = { message: `HTTP ${response.status}`, status: response.status };
            throw err;
        }
        return undefined as unknown as T;
    }

    if (!response.ok) {
        const payload = json as Partial<ApiError>;
        const err: ApiError = {
            message: payload.message ?? `HTTP ${response.status}`,
            errors: payload.errors,
            status: response.status,
        };
        throw err;
    }

    return json as T;
}

const api = {
    get<T>(path: string): Promise<T> {
        return request<T>('GET', path);
    },
    post<T>(path: string, body?: unknown): Promise<T> {
        return request<T>('POST', path, body);
    },
    put<T>(path: string, body?: unknown): Promise<T> {
        return request<T>('PUT', path, body);
    },
    del<T>(path: string): Promise<T> {
        return request<T>('DELETE', path);
    },
};

export default api;
