import { getUserRestaurants } from '@/lib/auth/helpers';
import { getStaff } from '@/app/actions/staff';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { StaffCard } from '@/components/cards/StaffCard';
import { Button } from '@/components/ui/button';
import { Plus, Users } from 'lucide-react';
import Link from 'next/link';

export default async function StaffPage() {
  const restaurants = await getUserRestaurants();
  const restaurantId = restaurants[0]?.id;

  if (!restaurantId) {
    return (
      <div className="space-y-6">
        <PageHeader title="Персонал" />
        <EmptyState icon={Users} title="Нет ресторана" description="Создайте ресторан" />
      </div>
    );
  }

  const staffList = await getStaff(restaurantId);

  return (
    <div className="space-y-6">
      <PageHeader title="Персонал" description={`Всего: ${staffList.length}`}>
        <Button asChild>
          <Link href="/dashboard/staff/new">
            <Plus className="h-4 w-4 mr-2" /> Добавить
          </Link>
        </Button>
      </PageHeader>

      {staffList.length === 0 ? (
        <EmptyState icon={Users} title="Нет сотрудников" description="Добавьте персонал для управления">
          <Button asChild>
            <Link href="/dashboard/staff/new"><Plus className="h-4 w-4 mr-2" /> Добавить сотрудника</Link>
          </Button>
        </EmptyState>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {staffList.map((s) => <StaffCard key={s.id} staff={s} />)}
        </div>
      )}
    </div>
  );
}
