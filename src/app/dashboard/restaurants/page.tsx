import { getUserRestaurants } from '@/lib/auth/helpers';
import { RestaurantCard } from '@/components/cards/RestaurantCard';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { Button } from '@/components/ui/button';
import { Plus, Store } from 'lucide-react';
import Link from 'next/link';

export default async function RestaurantsPage() {
  const restaurants = await getUserRestaurants();

  return (
    <div className="space-y-6">
      <PageHeader title="Рестораны" description="Управление вашими ресторанами">
        <Button asChild>
          <Link href="/dashboard/restaurants/new">
            <Plus className="h-4 w-4 mr-2" /> Добавить
          </Link>
        </Button>
      </PageHeader>

      {restaurants.length === 0 ? (
        <EmptyState
          icon={Store}
          title="Нет ресторанов"
          description="Создайте свой первый ресторан, чтобы начать работу"
        >
          <Button asChild>
            <Link href="/dashboard/restaurants/new">
              <Plus className="h-4 w-4 mr-2" /> Создать ресторан
            </Link>
          </Button>
        </EmptyState>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {restaurants.map((r) => (
            <RestaurantCard key={r.id} restaurant={r} />
          ))}
        </div>
      )}
    </div>
  );
}
