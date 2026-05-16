import { getUserRestaurants } from '@/lib/auth/helpers';
import { createClient } from '@/lib/supabase/server';
import { BranchCard } from '@/components/cards/BranchCard';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { Button } from '@/components/ui/button';
import { Plus, GitBranch } from 'lucide-react';
import Link from 'next/link';

export default async function BranchesPage() {
  const restaurants = await getUserRestaurants();
  const supabase = await createClient();

  const restaurantIds = restaurants.map((r) => r.id);
  const { data: branches } = restaurantIds.length > 0
    ? await supabase
        .from('branches')
        .select('*')
        .in('restaurant_id', restaurantIds)
        .eq('is_active', true)
        .order('created_at', { ascending: false })
    : { data: [] };

  return (
    <div className="space-y-6">
      <PageHeader title="Филиалы" description="Управление филиалами ресторанов">
        <Button asChild>
          <Link href="/dashboard/branches/new">
            <Plus className="h-4 w-4 mr-2" /> Добавить
          </Link>
        </Button>
      </PageHeader>

      {!branches?.length ? (
        <EmptyState icon={GitBranch} title="Нет филиалов" description="Сначала создайте ресторан, затем добавьте филиалы">
          <Button asChild>
            <Link href="/dashboard/branches/new"><Plus className="h-4 w-4 mr-2" /> Создать филиал</Link>
          </Button>
        </EmptyState>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {branches.map((b) => <BranchCard key={b.id} branch={b} />)}
        </div>
      )}
    </div>
  );
}
