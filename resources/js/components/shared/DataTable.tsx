import { type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { RefreshCw } from 'lucide-react';

export interface Column<T> {
    key: string;
    label: string;
    className?: string;
    render?: (row: T) => ReactNode;
}

interface DataTableProps<T> {
    columns: Column<T>[];
    data: T[];
    loading?: boolean;
    error?: string | null;
    emptyMessage?: string;
    emptyAction?: ReactNode;
    onRetry?: () => void;
}

export function DataTable<T extends Record<string, any>>({
    columns,
    data,
    loading = false,
    error = null,
    emptyMessage = 'Belum ada data tersedia.',
    emptyAction,
    onRetry,
}: DataTableProps<T>) {
    return (
        <div className="w-full overflow-hidden rounded-md border border-slate-200 dark:border-border bg-white dark:bg-card text-card-foreground shadow-xs">
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 dark:border-border bg-slate-50 dark:bg-secondary/60 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-muted-foreground">
                        <tr>
                            {columns.map((col) => (
                                <th
                                    key={col.key}
                                    className={`px-4 py-3.5 ${col.className ?? ''}`}
                                >
                                    {col.label}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-border/40">
                        {loading ? (
                            Array.from({ length: 5 }).map((_, rowIndex) => (
                                <tr key={rowIndex} className="animate-pulse">
                                    {columns.map((col, colIndex) => (
                                        <td key={col.key} className="px-4 py-4">
                                            <div
                                                className="h-4 rounded bg-slate-100 dark:bg-muted/70"
                                                style={{
                                                    width:
                                                        colIndex === 0
                                                            ? '40%'
                                                            : colIndex === 1
                                                            ? '75%'
                                                            : '60%',
                                                }}
                                            />
                                        </td>
                                    ))}
                                </tr>
                            ))
                        ) : error ? (
                            <tr>
                                <td
                                    colSpan={columns.length}
                                    className="px-4 py-12 text-center"
                                >
                                    <div className="flex flex-col items-center justify-center gap-2">
                                        <p className="text-sm font-medium text-red-600 dark:text-red-400">
                                            {error}
                                        </p>
                                        {onRetry && (
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={onRetry}
                                                className="mt-2 gap-1.5"
                                            >
                                                <RefreshCw className="h-3.5 w-3.5" />
                                                Coba lagi
                                            </Button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ) : data.length === 0 ? (
                            <tr>
                                <td
                                    colSpan={columns.length}
                                    className="px-4 py-12 text-center"
                                >
                                    <div className="flex flex-col items-center justify-center gap-3">
                                        <p className="text-sm text-slate-500 dark:text-muted-foreground">
                                            {emptyMessage}
                                        </p>
                                        {emptyAction}
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            data.map((row, idx) => (
                                <tr
                                    key={row.id ?? idx}
                                    className="transition-colors hover:bg-slate-50/80 dark:hover:bg-accent/40"
                                >
                                    {columns.map((col) => (
                                        <td
                                            key={col.key}
                                            className={`px-4 py-3.5 text-slate-700 dark:text-foreground ${
                                                col.className ?? ''
                                            }`}
                                        >
                                            {col.render
                                                ? col.render(row)
                                                : row[col.key] !== null &&
                                                  row[col.key] !== undefined
                                                ? String(row[col.key])
                                                : '-'}
                                        </td>
                                    ))}
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
