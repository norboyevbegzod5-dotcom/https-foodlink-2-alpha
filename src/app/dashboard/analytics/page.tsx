import { getUserRestaurants } from '@/lib/auth/helpers';
import { createClient } from '@/lib/supabase/server';
import { PageHeader } from '@/components/shared/PageHeader';
import { DashboardStats } from '@/components/shared/DashboardStats';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Bell, Users, Clock, TrendingDown, TrendingUp } from 'lucide-react';

function formatMinSec(minutes: number): string {
  if (minutes < 1) return `${Math.round(minutes * 60)} сек`;
  const m = Math.floor(minutes);
  const s = Math.round((minutes - m) * 60);
  return s > 0 ? `${m} мин ${s} сек` : `${m} мин`;
}

export default async function AnalyticsPage() {
  const restaurants = await getUserRestaurants();
  const supabase = await createClient();
  const restaurantIds = restaurants.map((r) => r.id);

  let reviewStats = { total: 0, positive: 0, negative: 0, avg: 0 };
  let callStats = { total: 0, pending: 0, completed: 0, avgResponseMin: 0, minResponseMin: 0, maxResponseMin: 0 };
  let staffStats = { total: 0, onDuty: 0, late: 0 };

  if (restaurantIds.length > 0) {
    const [reviews, calls, staff, attendance] = await Promise.all([
      supabase.from('reviews').select('rating, sentiment').in('restaurant_id', restaurantIds),
      supabase.from('waiter_calls').select('status, created_at, completed_at').in('restaurant_id', restaurantIds),
      supabase.from('staff').select('id').in('restaurant_id', restaurantIds).eq('is_active', true),
      supabase.from('staff_attendance').select('status').in('restaurant_id', restaurantIds)
        .gte('check_in_at', new Date().toISOString().split('T')[0] + 'T00:00:00'),
    ]);

    const reviewData = reviews.data || [];
    reviewStats.total = reviewData.length;
    reviewStats.positive = reviewData.filter((r) => r.sentiment === 'positive').length;
    reviewStats.negative = reviewData.filter((r) => r.sentiment === 'negative').length;
    reviewStats.avg = reviewData.length > 0
      ? +(reviewData.reduce((s, r) => s + r.rating, 0) / reviewData.length).toFixed(1)
      : 0;

    const callData = calls.data || [];
    callStats.total = callData.length;
    callStats.pending = callData.filter((c) => c.status === 'pending').length;
    callStats.completed = callData.filter((c) => c.status === 'completed').length;

    const completedCalls = callData.filter((c) => c.status === 'completed' && c.completed_at);
    if (completedCalls.length > 0) {
      const responseTimes = completedCalls.map((c) => {
        const diff = new Date(c.completed_at!).getTime() - new Date(c.created_at).getTime();
        return diff / 60000;
      });
      callStats.avgResponseMin = +(responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length).toFixed(1);
      callStats.minResponseMin = +Math.min(...responseTimes).toFixed(1);
      callStats.maxResponseMin = +Math.max(...responseTimes).toFixed(1);
    }

    staffStats.total = staff.data?.length || 0;
    const attendanceData = attendance.data || [];
    staffStats.onDuty = attendanceData.filter((a) => a.status === 'checked_in').length;
    staffStats.late = attendanceData.filter((a) => a.status === 'late').length;
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Аналитика" description="Детальная статистика по ресторанам" />

      <DashboardStats stats={[
        { title: 'Всего отзывов', value: reviewStats.total, icon: 'Star' },
        { title: 'Средний рейтинг', value: reviewStats.avg, icon: 'TrendingUp' },
        { title: 'Позитивные', value: reviewStats.positive, icon: 'Star' },
        { title: 'Негативные', value: reviewStats.negative, icon: 'Star' },
      ]} />

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Bell className="h-4 w-4" /> Вызовы официанта
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Всего</span><span className="font-medium">{callStats.total}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Ожидают</span><span className="font-medium text-orange-600">{callStats.pending}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Выполнено</span><span className="font-medium text-green-600">{callStats.completed}</span></div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Clock className="h-4 w-4" /> Время реагирования
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Среднее</span>
              <span className="font-bold text-primary">
                {callStats.avgResponseMin > 0 ? formatMinSec(callStats.avgResponseMin) : '—'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground flex items-center gap-1"><TrendingDown className="h-3 w-3 text-green-600" /> Лучшее</span>
              <span className="font-medium text-green-600">
                {callStats.minResponseMin > 0 ? formatMinSec(callStats.minResponseMin) : '—'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground flex items-center gap-1"><TrendingUp className="h-3 w-3 text-red-600" /> Худшее</span>
              <span className="font-medium text-red-600">
                {callStats.maxResponseMin > 0 ? formatMinSec(callStats.maxResponseMin) : '—'}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="h-4 w-4" /> Персонал сегодня
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Всего сотрудников</span><span className="font-medium">{staffStats.total}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">На смене</span><span className="font-medium text-green-600">{staffStats.onDuty}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Опоздали</span><span className="font-medium text-red-600">{staffStats.late}</span></div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
