import { getUserRestaurants } from '@/lib/auth/helpers';
import { createClient } from '@/lib/supabase/server';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { TableCard } from '@/components/cards/TableCard';
import { Button } from '@/components/ui/button';
import { Plus, TableProperties } from 'lucide-react';
import Link from 'next/link';

export default async function TablesPage() {
  const restaurants = await getUserRestaurants();
  const supabase = await createClient();
  const restaurantIds = restaurants.map((r) => r.id);

  const { data: tables } = restaurantIds.length > 0
    ? await supabase
        .from('restaurant_tables')
        .select('*, qr_codes(qr_data)')
        .in('restaurant_id', restaurantIds)
        .eq('is_active', true)
        .order('number')
    : { data: [] };

  return (
    <div className="space-y-6">
      <PageHeader title="Столы" description={`Всего: ${tables?.length || 0}`}>
        <Button asChild>
          <Link href="/dashboard/tables/new"><Plus className="h-4 w-4 mr-2" /> Добавить</Link>
        </Button>
      </PageHeader>

      {!tables?.length ? (
        <EmptyState icon={TableProperties} title="Нет столов" description="Сначала создайте залы, затем добавьте столы">
          <Button asChild>
            <Link href="/dashboard/tables/new"><Plus className="h-4 w-4 mr-2" /> Создать стол</Link>
          </Button>
        </EmptyState>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {tables.map((t) => <TableCard key={t.id} table={t} />)}
        </div>
      )}
    </div>
  );
}
