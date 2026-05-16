import { createClient } from '@/lib/supabase/server';
import { requireAuth } from '@/lib/auth/helpers';
import { DashboardStats } from '@/components/shared/DashboardStats';
import { PageHeader } from '@/components/shared/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default async function DashboardPage() {
  const user = await requireAuth();
  const supabase = await createClient();

  const { data: restaurants } = await supabase
    .from('restaurants')
    .select('id')
    .eq('owner_id', user.id)
    .eq('is_active', true);

  const restaurantIds = restaurants?.map((r) => r.id) || [];

  let branchCount = 0;
  let tableCount = 0;
  let reviewCount = 0;
  let negativeReviews = 0;
  let avgRating = 0;
  let waiterCalls = 0;
  let activeStaff = 0;
  let lateStaff = 0;
  let onDutyCount = 0;

  if (restaurantIds.length > 0) {
    const [branches, tables, reviews, calls, staff, attendance] = await Promise.all([
      supabase.from('branches').select('id', { count: 'exact' }).in('restaurant_id', restaurantIds).eq('is_active', true),
      supabase.from('restaurant_tables').select('id', { count: 'exact' }).in('restaurant_id', restaurantIds).eq('is_active', true),
      supabase.from('reviews').select('rating, sentiment').in('restaurant_id', restaurantIds),
      supabase.from('waiter_calls').select('id', { count: 'exact' }).in('restaurant_id', restaurantIds).eq('status', 'pending'),
      supabase.from('staff').select('id', { count: 'exact' }).in('restaurant_id', restaurantIds).eq('is_active', true),
      supabase.from('staff_attendance').select('status').in('restaurant_id', restaurantIds).eq('status', 'checked_in'),
    ]);

    branchCount = branches.count || 0;
    tableCount = tables.count || 0;
    reviewCount = reviews.data?.length || 0;
    negativeReviews = reviews.data?.filter((r) => r.sentiment === 'negative').length || 0;
    avgRating = reviewCount > 0
      ? +(reviews.data!.reduce((sum, r) => sum + r.rating, 0) / reviewCount).toFixed(1)
      : 0;
    waiterCalls = calls.count || 0;
    activeStaff = staff.count || 0;
    onDutyCount = attendance.data?.length || 0;
    lateStaff = attendance.data?.filter((a) => a.status === 'late').length || 0;
  }

  const stats = [
    { title: 'Рестораны', value: restaurantIds.length, icon: 'Store' },
    { title: 'Филиалы', value: branchCount, icon: 'GitBranch' },
    { title: 'Столы', value: tableCount, icon: 'TableProperties' },
    { title: 'Отзывы', value: reviewCount, description: `Средний: ${avgRating}⭐`, icon: 'Star' },
    { title: 'Негативные', value: negativeReviews, icon: 'TrendingDown' },
    { title: 'Вызовы (ожид.)', value: waiterCalls, icon: 'Bell' },
    { title: 'Персонал', value: activeStaff, icon: 'Users' },
    { title: 'На смене / Опоздал', value: `${onDutyCount} / ${lateStaff}`, icon: 'Clock' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Обзор" description="Сводная информация по вашим ресторанам" />
      <DashboardStats stats={stats} />

      {restaurantIds.length === 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Добро пожаловать в FoodLink!</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              Начните с создания вашего ресторана, затем добавьте филиалы, залы и столы.
            </p>
            <a href="/dashboard/restaurants" className="text-primary underline font-medium">
              Создать ресторан →
            </a>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
