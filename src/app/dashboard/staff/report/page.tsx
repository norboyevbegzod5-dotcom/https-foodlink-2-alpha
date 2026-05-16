import { createClient } from '@/lib/supabase/server';
import { requireAuth, getUserRestaurants } from '@/lib/auth/helpers';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Users } from 'lucide-react';
import type { StaffRole } from '@/types/enums';
import { STAFF_ROLE_LABELS } from '@/types/enums';
import { StaffReportFilters } from './StaffReportFilters';

interface StaffReportRow {
  staffId: string;
  staffName: string;
  role: StaffRole;
  sessions: number;
  uniqueDays: Set<string>;
  totalMinutes: number;
  lateCount: number;
  branchWeeklyTarget: number;
}

interface SearchParams {
  month?: string;
  branch_id?: string;
}

function weeksInRange(startDate: Date, endDate: Date): number {
  const ms = endDate.getTime() - startDate.getTime();
  return Math.max(1, ms / (7 * 24 * 60 * 60 * 1000));
}

export default async function StaffReportPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  await requireAuth();
  const restaurants = await getUserRestaurants();
  const restaurantId = restaurants[0]?.id;

  if (!restaurantId) {
    return (
      <div className="space-y-6">
        <PageHeader title="Отчёт по персоналу" />
        <EmptyState icon={Users} title="Нет ресторана" description="Создайте ресторан" />
      </div>
    );
  }

  const sp = await searchParams;
  const now = new Date();
  const selectedMonth = sp.month || `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const selectedBranchId = sp.branch_id || '';

  const [year, month] = selectedMonth.split('-').map(Number);
  const startDate = `${selectedMonth}-01T00:00:00`;
  const endDate = new Date(year, month, 1).toISOString();

  const supabase = await createClient();

  const { data: branches } = await supabase
    .from('branches')
    .select('id, name, weekly_hours_target')
    .eq('restaurant_id', restaurantId)
    .eq('is_active', true)
    .order('name');

  const branchMap = new Map<string, number>();
  for (const b of branches || []) {
    branchMap.set(b.id, b.weekly_hours_target || 40);
  }

  let attendanceQuery = supabase
    .from('staff_attendance')
    .select('*, staff(id, full_name, role)')
    .eq('restaurant_id', restaurantId)
    .gte('check_in_at', startDate)
    .lt('check_in_at', endDate)
    .order('check_in_at', { ascending: false });

  if (selectedBranchId) {
    attendanceQuery = attendanceQuery.eq('branch_id', selectedBranchId);
  }

  const { data: attendance } = await attendanceQuery;
  const records = attendance || [];

  const staffMap = new Map<string, StaffReportRow>();

  for (const rec of records) {
    const staff = rec.staff as { id: string; full_name: string; role: StaffRole } | null;
    if (!staff) continue;

    if (!staffMap.has(staff.id)) {
      staffMap.set(staff.id, {
        staffId: staff.id,
        staffName: staff.full_name,
        role: staff.role,
        sessions: 0,
        uniqueDays: new Set<string>(),
        totalMinutes: 0,
        lateCount: 0,
        branchWeeklyTarget: branchMap.get(rec.branch_id) || 40,
      });
    }

    const row = staffMap.get(staff.id)!;
    row.sessions++;

    const day = new Date(rec.check_in_at).toISOString().split('T')[0];
    row.uniqueDays.add(day);

    if (rec.check_out_at) {
      const duration = Math.round(
        (new Date(rec.check_out_at).getTime() - new Date(rec.check_in_at).getTime()) / 60000
      );
      row.totalMinutes += Math.max(0, duration);
    }

    if (rec.status === 'late') {
      row.lateCount++;
    }
  }

  const periodStart = new Date(year, month - 1, 1);
  const periodEnd = new Date(year, month, 0);
  const effectiveEnd = periodEnd > now ? now : periodEnd;
  const weeksElapsed = weeksInRange(periodStart, effectiveEnd);

  const rows = Array.from(staffMap.values()).map((r) => {
    const totalHours = r.totalMinutes / 60;
    const expectedHours = r.branchWeeklyTarget * weeksElapsed;
    const deficit = Math.max(0, expectedHours - totalHours);
    return {
      staffId: r.staffId,
      staffName: r.staffName,
      role: r.role,
      sessions: r.sessions,
      daysWorked: r.uniqueDays.size,
      totalMinutes: r.totalMinutes,
      totalHours,
      expectedHours: Math.round(expectedHours),
      deficit: Math.round(deficit),
      lateCount: r.lateCount,
      weeklyTarget: r.branchWeeklyTarget,
    };
  });
  rows.sort((a, b) => a.staffName.localeCompare(b.staffName));

  const totalHours = Math.round(rows.reduce((s, r) => s + r.totalMinutes, 0) / 60);
  const totalLate = rows.reduce((s, r) => s + r.lateCount, 0);

  const monthLabel = new Intl.DateTimeFormat('ru-RU', { month: 'long', year: 'numeric' }).format(new Date(year, month - 1));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Отчёт по персоналу"
        description={`${monthLabel} | Сотрудников: ${rows.length} | Всего часов: ${totalHours} | Опозданий: ${totalLate}`}
      />

      <StaffReportFilters
        branches={(branches || []).map((b) => ({ id: b.id, name: b.name }))}
        selectedMonth={selectedMonth}
        selectedBranchId={selectedBranchId}
      />

      {rows.length === 0 ? (
        <EmptyState icon={Users} title="Нет данных" description="За выбранный период нет записей посещаемости" />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Детализация по сотрудникам
              <span className="text-xs font-normal text-muted-foreground ml-2">
                (норма: {rows[0]?.weeklyTarget || 40}ч/нед &middot; {weeksElapsed.toFixed(1)} нед. в периоде)
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-left px-4 py-3 font-medium">Сотрудник</th>
                    <th className="text-left px-4 py-3 font-medium">Роль</th>
                    <th className="text-center px-4 py-3 font-medium">Сессий</th>
                    <th className="text-center px-4 py-3 font-medium">Дней</th>
                    <th className="text-center px-4 py-3 font-medium">Часов</th>
                    <th className="text-center px-4 py-3 font-medium">Норма</th>
                    <th className="text-center px-4 py-3 font-medium">Недоработка</th>
                    <th className="text-center px-4 py-3 font-medium">Опоздания</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => {
                    const hrs = Math.floor(row.totalMinutes / 60);
                    const mins = row.totalMinutes % 60;
                    const hasDeficit = row.deficit > 0;
                    const pct = row.expectedHours > 0
                      ? Math.round((row.totalHours / row.expectedHours) * 100)
                      : 100;

                    return (
                      <tr key={row.staffId} className="border-b last:border-0 hover:bg-muted/30">
                        <td className="px-4 py-3 font-medium">{row.staffName}</td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {STAFF_ROLE_LABELS[row.role] || row.role}
                        </td>
                        <td className="px-4 py-3 text-center text-muted-foreground">{row.sessions}</td>
                        <td className="px-4 py-3 text-center">{row.daysWorked}</td>
                        <td className="px-4 py-3 text-center font-medium">
                          {hrs}ч {mins > 0 ? `${mins}м` : ''}
                        </td>
                        <td className="px-4 py-3 text-center text-muted-foreground">
                          {row.expectedHours}ч
                        </td>
                        <td className="px-4 py-3 text-center">
                          {hasDeficit ? (
                            <span className="text-red-600 font-medium">
                              -{row.deficit}ч
                              <span className="text-xs ml-1">({pct}%)</span>
                            </span>
                          ) : (
                            <span className="text-green-600 font-medium">{pct}%</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-center">
                          {row.lateCount > 0 ? (
                            <Badge variant="destructive" className="text-xs">{row.lateCount}</Badge>
                          ) : (
                            <Badge variant="secondary" className="text-xs">0</Badge>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
