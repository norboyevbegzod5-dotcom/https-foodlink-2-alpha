import { getUserRestaurants } from '@/lib/auth/helpers';
import { createClient } from '@/lib/supabase/server';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Plus, DoorOpen } from 'lucide-react';
import Link from 'next/link';

export default async function HallsPage() {
  const restaurants = await getUserRestaurants();
  const supabase = await createClient();
  const restaurantIds = restaurants.map((r) => r.id);

  const { data: halls } = restaurantIds.length > 0
    ? await supabase
        .from('halls')
        .select('*, branches(name)')
        .in('restaurant_id', restaurantIds)
        .eq('is_active', true)
        .order('sort_order')
    : { data: [] };

  return (
    <div className="space-y-6">
      <PageHeader title="Залы" description="Управление залами филиалов">
        <Button asChild>
          <Link href="/dashboard/halls/new"><Plus className="h-4 w-4 mr-2" /> Добавить</Link>
        </Button>
      </PageHeader>

      {!halls?.length ? (
        <EmptyState icon={DoorOpen} title="Нет залов" description="Добавьте залы к филиалам">
          <Button asChild>
            <Link href="/dashboard/halls/new"><Plus className="h-4 w-4 mr-2" /> Создать зал</Link>
          </Button>
        </EmptyState>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {halls.map((hall) => (
            <Card key={hall.id}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{hall.name}</CardTitle>
                  <Badge variant="outline">Этаж {hall.floor}</Badge>
                </div>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                <p>Филиал: {(hall.branches as { name: string } | null)?.name || '—'}</p>
                {hall.description && <p className="mt-1">{hall.description}</p>}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
