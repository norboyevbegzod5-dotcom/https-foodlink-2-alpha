import { getUserRestaurants } from '@/lib/auth/helpers';
import { getWaiterCalls } from '@/app/actions/waiter-calls';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { Bell } from 'lucide-react';
import { WaiterCallsList } from './WaiterCallsList';

export default async function WaiterCallsPage() {
  const restaurants = await getUserRestaurants();
  const restaurantId = restaurants[0]?.id;

  if (!restaurantId) {
    return (
      <div className="space-y-6">
        <PageHeader title="Вызовы официанта" />
        <EmptyState icon={Bell} title="Нет ресторана" description="Создайте ресторан" />
      </div>
    );
  }

  const calls = await getWaiterCalls(restaurantId);
  const pendingCount = calls.filter((c) => c.status === 'pending').length;
  const acceptedCount = calls.filter((c) => c.status === 'accepted').length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Вызовы официанта"
        description={`Ожидают: ${pendingCount} | В работе: ${acceptedCount}`}
      />

      {calls.length === 0 ? (
        <EmptyState icon={Bell} title="Нет вызовов" description="Вызовы появятся когда клиенты нажмут кнопку" />
      ) : (
        <WaiterCallsList calls={calls} />
      )}
    </div>
  );
}
