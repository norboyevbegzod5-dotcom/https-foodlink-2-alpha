import { createClient } from '@/lib/supabase/server';
import { DashboardStats } from '@/components/shared/DashboardStats';
import { PageHeader } from '@/components/shared/PageHeader';

export default async function AdminDashboardPage() {
  const supabase = await createClient();

  const [restaurants, users, subscriptions, reviews, branches, tables] = await Promise.all([
    supabase.from('restaurants').select('id', { count: 'exact' }),
    supabase.from('profiles').select('id', { count: 'exact' }),
    supabase.from('subscriptions').select('status').eq('status', 'active'),
    supabase.from('reviews').select('id', { count: 'exact' }),
    supabase.from('branches').select('id', { count: 'exact' }),
    supabase.from('restaurant_tables').select('id', { count: 'exact' }),
  ]);

  const stats = [
    { title: 'Рестораны', value: restaurants.count || 0, icon: 'Store' },
    { title: 'Пользователи', value: users.count || 0, icon: 'Users' },
    { title: 'Активные подписки', value: subscriptions.data?.length || 0, icon: 'CreditCard' },
    { title: 'Отзывы', value: reviews.count || 0, icon: 'Star' },
    { title: 'Филиалы', value: branches.count || 0, icon: 'GitBranch' },
    { title: 'Столы', value: tables.count || 0, icon: 'TableProperties' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Super Admin" description="Обзор платформы" />
      <DashboardStats stats={stats} />
    </div>
  );
}
