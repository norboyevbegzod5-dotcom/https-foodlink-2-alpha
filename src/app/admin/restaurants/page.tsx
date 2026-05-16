import { createClient } from '@/lib/supabase/server';
import { PageHeader } from '@/components/shared/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/lib/utils';

export default async function AdminRestaurantsPage() {
  const supabase = await createClient();
  const { data: restaurants } = await supabase
    .from('restaurants')
    .select('*, profiles(email, full_name), subscriptions(plan, status)')
    .order('created_at', { ascending: false });

  return (
    <div className="space-y-6">
      <PageHeader title="Все рестораны" description={`Всего: ${restaurants?.length || 0}`} />

      <div className="space-y-3">
        {restaurants?.map((r) => {
          const owner = r.profiles as { email: string; full_name: string | null } | null;
          const sub = r.subscriptions as { plan: string; status: string } | null;
          return (
            <Card key={r.id}>
              <CardContent className="pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{r.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {owner?.full_name || owner?.email || 'Нет владельца'} &middot; {formatDate(r.created_at)}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Badge variant={r.is_active ? 'default' : 'destructive'}>
                      {r.is_active ? 'Активен' : 'Заблокирован'}
                    </Badge>
                    {sub && (
                      <Badge variant="outline">
                        {sub.plan} / {sub.status}
                      </Badge>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
