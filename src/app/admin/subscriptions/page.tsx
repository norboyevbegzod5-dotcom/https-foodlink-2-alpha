import { createClient } from '@/lib/supabase/server';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { CreditCard } from 'lucide-react';
import { SubscriptionsList } from './SubscriptionsList';

export default async function AdminSubscriptionsPage() {
  const supabase = await createClient();

  const { data: subscriptions } = await supabase
    .from('subscriptions')
    .select('*, restaurants(id, name)')
    .order('created_at', { ascending: false });

  const { data: restaurants } = await supabase
    .from('restaurants')
    .select('id, name')
    .eq('is_active', true)
    .order('name');

  const existingRestIds = new Set((subscriptions || []).map((s) => s.restaurant_id));
  const restaurantsWithoutSub = (restaurants || []).filter((r) => !existingRestIds.has(r.id));

  return (
    <div className="space-y-6">
      <PageHeader title="Подписки" description={`Всего: ${subscriptions?.length || 0}`} />
      {(!subscriptions || subscriptions.length === 0) && restaurantsWithoutSub.length === 0 ? (
        <EmptyState icon={CreditCard} title="Нет подписок" description="Подписки появятся при добавлении ресторанов" />
      ) : (
        <SubscriptionsList
          subscriptions={subscriptions || []}
          restaurantsWithoutSub={restaurantsWithoutSub}
        />
      )}
    </div>
  );
}
