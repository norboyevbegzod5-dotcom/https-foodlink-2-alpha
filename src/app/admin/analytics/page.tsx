import { createClient } from '@/lib/supabase/server';
import { DashboardStats } from '@/components/shared/DashboardStats';
import { PageHeader } from '@/components/shared/PageHeader';

export default async function AdminAnalyticsPage() {
  const supabase = await createClient();

  const [restaurants, users, reviews, calls, qrScans, attendance] = await Promise.all([
    supabase.from('restaurants').select('id', { count: 'exact' }),
    supabase.from('profiles').select('id', { count: 'exact' }),
    supabase.from('reviews').select('id', { count: 'exact' }),
    supabase.from('waiter_calls').select('id', { count: 'exact' }),
    supabase.from('qr_codes').select('scan_count'),
    supabase.from('staff_attendance').select('id', { count: 'exact' }),
  ]);

  const totalScans = qrScans.data?.reduce((sum, q) => sum + (q.scan_count || 0), 0) || 0;

  return (
    <div className="space-y-6">
      <PageHeader title="Аналитика платформы" description="Статистика по всей платформе" />
      <DashboardStats stats={[
        { title: 'Рестораны', value: restaurants.count || 0, icon: 'Store' },
        { title: 'Пользователи', value: users.count || 0, icon: 'Users' },
        { title: 'Отзывы', value: reviews.count || 0, icon: 'Star' },
        { title: 'Вызовы', value: calls.count || 0, icon: 'Bell' },
        { title: 'QR сканирования', value: totalScans, icon: 'QrCode' },
        { title: 'Check-ins', value: attendance.count || 0, icon: 'Clock' },
      ]} />
    </div>
  );
}
