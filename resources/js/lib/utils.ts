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
            return 'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-700/60';
        case 'Dipanggil':
        case 'Diproses':
        case 'Dirawat':
            return 'bg-cyan-100 text-cyan-800 dark:bg-[#00818A]/25 dark:text-[#DBEDF3] dark:border-[#00818A]/60';
        case 'Selesai':
        case 'Siap Diambil':
            return 'bg-teal-100 text-teal-800 dark:bg-teal-950/50 dark:text-teal-300 dark:border-teal-700/60';
        case 'Batal':
        case 'Pemeliharaan':
            return 'bg-red-100 text-red-800 dark:bg-red-950/50 dark:text-red-300 dark:border-red-700/60';
        case 'Tersedia':
            return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-700/60';
        case 'Pulang':
        case 'Rujuk':
            return 'bg-slate-100 text-slate-700 dark:bg-slate-800/60 dark:text-slate-300 dark:border-slate-700/60';
        default:
            return 'bg-gray-100 text-gray-700 dark:bg-slate-800/60 dark:text-slate-300 dark:border-slate-700/60';
    }
}
