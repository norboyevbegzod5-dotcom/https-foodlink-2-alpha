import { Badge } from '@/components/ui/badge';
import type { AttendanceStatus } from '@/types/enums';
import { ATTENDANCE_STATUS_LABELS } from '@/types/enums';

const variants: Record<AttendanceStatus, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  checked_in: 'default',
  on_break: 'secondary',
  checked_out: 'outline',
  late: 'destructive',
  absent: 'destructive',
};

export function AttendanceStatusBadge({ status }: { status: AttendanceStatus }) {
  return (
    <Badge variant={variants[status]}>
      {ATTENDANCE_STATUS_LABELS[status]}
    </Badge>
  );
}
