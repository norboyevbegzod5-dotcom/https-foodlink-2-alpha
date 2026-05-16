import { getUserRestaurants } from '@/lib/auth/helpers';
import { getAttendance } from '@/app/actions/staff';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { AttendanceStatusBadge } from '@/components/shared/AttendanceStatusBadge';
import { Card, CardContent } from '@/components/ui/card';
import { Clock } from 'lucide-react';
import { formatDateTime, formatTime, calculateDurationMinutes } from '@/lib/utils';
import type { AttendanceStatus, StaffRole } from '@/types/enums';
import { STAFF_ROLE_LABELS } from '@/types/enums';

export default async function AttendancePage() {
  const restaurants = await getUserRestaurants();
  const restaurantId = restaurants[0]?.id;

  if (!restaurantId) {
    return (
      <div className="space-y-6">
        <PageHeader title="Посещаемость" />
        <EmptyState icon={Clock} title="Нет ресторана" description="Создайте ресторан" />
      </div>
    );
  }

  const today = new Date().toISOString().split('T')[0];
  const attendance = await getAttendance(restaurantId, undefined, today);

  return (
    <div className="space-y-6">
      <PageHeader title="Посещаемость" description={`Сегодня: ${today} | На смене: ${attendance.filter((a) => a.status === 'checked_in').length}`} />

      {attendance.length === 0 ? (
        <EmptyState icon={Clock} title="Нет записей" description="Сотрудники ещё не отметились сегодня" />
      ) : (
        <div className="space-y-3">
          {attendance.map((a) => {
            const staffData = a.staff as { full_name: string; role: StaffRole; phone: string } | null;
            const duration = a.check_out_at
              ? calculateDurationMinutes(a.check_in_at, a.check_out_at)
              : calculateDurationMinutes(a.check_in_at, new Date().toISOString());

            return (
              <Card key={a.id}>
                <CardContent className="pt-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {a.selfie_url ? (
                        <img
                          src={a.selfie_url}
                          alt={staffData?.full_name || 'Selfie'}
                          className="h-10 w-10 rounded-full object-cover border"
                        />
                      ) : (
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <span className="font-semibold text-primary text-sm">
                            {staffData?.full_name?.[0] || '?'}
                          </span>
                        </div>
                      )}
                      <div>
                        <p className="font-medium text-sm">{staffData?.full_name || 'Сотрудник'}</p>
                        <p className="text-xs text-muted-foreground">
                          {staffData?.role ? STAFF_ROLE_LABELS[staffData.role] : ''} &middot;{' '}
                          {formatTime(a.check_in_at)} — {a.check_out_at ? formatTime(a.check_out_at) : 'на смене'}
                          {' '}({Math.floor(duration / 60)}ч {duration % 60}м)
                        </p>
                      </div>
                    </div>
                    <AttendanceStatusBadge status={a.status as AttendanceStatus} />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
