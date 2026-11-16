import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationMeta {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
}

interface PaginationProps {
    meta: PaginationMeta;
    onPageChange: (page: number) => void;
}

export function Pagination({ meta, onPageChange }: PaginationProps) {
    const { current_page, last_page, total } = meta;

    return (
        <div className="flex items-center justify-between gap-4 py-2">
            <p className="text-muted-foreground text-sm">
                Halaman <span className="font-medium text-foreground">{current_page}</span> dari{' '}
                <span className="font-medium text-foreground">{last_page}</span>
                {' '}· Total <span className="font-medium text-foreground">{total}</span> data
            </p>
            <div className="flex items-center gap-2">
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onPageChange(current_page - 1)}
                    disabled={current_page <= 1}
                    aria-label="Halaman sebelumnya"
                >
                    <ChevronLeft className="h-4 w-4" />
                    Sebelumnya
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onPageChange(current_page + 1)}
                    disabled={current_page >= last_page}
                    aria-label="Halaman berikutnya"
                >
                    Berikutnya
                    <ChevronRight className="h-4 w-4" />
                </Button>
            </div>
        </div>
    );
}
