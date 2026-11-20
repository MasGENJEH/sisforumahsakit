import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function formatRupiah(value: number): string {
    return (
        'Rp ' +
        value.toLocaleString('id-ID', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        })
    );
}

export function formatDate(date: string): string {
    return new Date(date).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
}

export function formatDateTime(date: string): string {
    return new Date(date).toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
    });
}

export function truncate(str: string, n: number): string {
    return str.length > n ? str.slice(0, n - 1) + '…' : str;
}

export function getStatusColor(status: string): string {
    switch (status) {
        case 'Menunggu':
        case 'Menunggu Racik':
            return 'bg-amber-100 text-amber-950 border-amber-400 dark:bg-amber-950/80 dark:text-amber-200 dark:border-amber-600';
        case 'Diproses':
            return 'bg-blue-100 text-blue-950 border-blue-400 dark:bg-blue-950/80 dark:text-blue-200 dark:border-blue-600';
        case 'Dipanggil':
        case 'Dirawat':
            return 'bg-cyan-100 text-cyan-950 border-cyan-400 dark:bg-[#00818A]/30 dark:text-[#DBEDF3] dark:border-[#00818A]/70';
        case 'Siap Diambil':
            return 'bg-emerald-100 text-emerald-950 border-emerald-400 dark:bg-emerald-950/80 dark:text-emerald-200 dark:border-emerald-600';
        case 'Selesai':
            return 'bg-slate-100 text-slate-800 border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-600';
        case 'Batal':
        case 'Dilewati':
        case 'Pemeliharaan':
            return 'bg-red-100 text-red-950 border-red-400 dark:bg-red-950/80 dark:text-red-200 dark:border-red-600';
        case 'Tersedia':
            return 'bg-emerald-100 text-emerald-950 border-emerald-400 dark:bg-emerald-950/80 dark:text-emerald-200 dark:border-emerald-600';
        case 'Pulang':
        case 'Rujuk':
            return 'bg-slate-100 text-slate-800 border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-600';
        default:
            return 'bg-slate-100 text-slate-800 border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-600';
    }
}
