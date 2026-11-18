import { Badge } from '@/components/ui/badge';
import { cn, getStatusColor } from '@/lib/utils';

interface StatusBadgeProps {
    status: string;
    className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
    return (
        <Badge
            className={cn(
                'border font-semibold shadow-none text-xs px-2.5 py-0.5 inline-flex items-center tracking-wide',
                getStatusColor(status),
                className,
            )}
        >
            <span className="inline-block size-1.5 rounded-full bg-current mr-1.5 shrink-0" />
            {status}
        </Badge>
    );
}
