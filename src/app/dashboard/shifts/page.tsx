import { getUserRestaurants } from '@/lib/auth/helpers';
import { getShifts } from '@/app/actions/shifts';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Plus, CalendarDays } from 'lucide-react';
import Link from 'next/link';
import type { StaffRole } from '@/types/enums';
import { STAFF_ROLE_LABELS } from '@/types/enums';

const shiftStatusLabels: Record<string, string> = {
  scheduled: 'Запланирована',
  in_progress: 'В процессе',
  completed: 'Завершена',
  cancelled: 'Отменена',
  missed: 'Пропущена',
};

export default async function ShiftsPage() {
  const restaurants = await getUserRestaurants();
  const restaurantId = restaurants[0]?.id;

  if (!restaurantId) {
    return (
      <div className="space-y-6">
        <PageHeader title="Смены" />
        <EmptyState icon={CalendarDays} title="Нет ресторана" description="Создайте ресторан" />
      </div>
    );
  }

  const shifts = await getShifts(restaurantId);

  return (
    <div className="space-y-6">
      <PageHeader title="Смены" description="Планирование и управление сменами">
        <Button asChild>
          <Link href="/dashboard/shifts/new"><Plus className="h-4 w-4 mr-2" /> Создать смену</Link>
        </Button>
      </PageHeader>

      {shifts.length === 0 ? (
        <EmptyState icon={CalendarDays} title="Нет смен" description="Создайте смены для сотрудников">
          <Button asChild>
            <Link href="/dashboard/shifts/new"><Plus className="h-4 w-4 mr-2" /> Создать смену</Link>
          </Button>
        </EmptyState>
      ) : (
        <div className="space-y-3">
          {shifts.map((shift) => {
            const staffData = shift.staff as { full_name: string; role: StaffRole } | null;
            return (
              <Card key={shift.id}>
                <CardContent className="pt-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm">{staffData?.full_name || 'Сотрудник'}</p>
                      <p className="text-xs text-muted-foreground">
                        {staffData?.role ? STAFF_ROLE_LABELS[staffData.role] : ''} &middot;{' '}
                        {shift.shift_date} &middot; {shift.start_time} — {shift.end_time}
                      </p>
                    </div>
                    <Badge variant={shift.status === 'missed' ? 'destructive' : 'secondary'}>
                      {shiftStatusLabels[shift.status] || shift.status}
                    </Badge>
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
