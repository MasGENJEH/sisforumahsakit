import { Badge } from '@/components/ui/badge';
import { cn, getStatusColor } from '@/lib/utils';

interface StatusBadgeProps {
    status: string;
}

export function StatusBadge({ status }: StatusBadgeProps) {
    return (
        <Badge
            className={cn(
                'border font-medium shadow-none',
                getStatusColor(status),
            )}
        >
            {status}
        </Badge>
    );
}
