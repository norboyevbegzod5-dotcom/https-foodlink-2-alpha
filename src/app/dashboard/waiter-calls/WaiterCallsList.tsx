'use client';

import { useRouter } from 'next/navigation';
import { updateWaiterCallStatus } from '@/app/actions/waiter-calls';
import { WaiterCallCard } from '@/components/cards/WaiterCallCard';
import { toast } from 'sonner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface Call {
  id: string;
  status: string;
  created_at: string;
  completed_at: string | null;
  restaurant_tables?: { number: number } | null;
  halls?: { name: string } | null;
  staff?: { full_name: string } | null;
}

export function WaiterCallsList({ calls }: { calls: Call[] }) {
  const router = useRouter();

  const pending = calls.filter((c) => c.status === 'pending');
  const accepted = calls.filter((c) => c.status === 'accepted');
  const completed = calls.filter((c) => c.status === 'completed');
  const cancelled = calls.filter((c) => c.status === 'cancelled');

  async function handleAccept(id: string) {
    const result = await updateWaiterCallStatus(id, 'accepted');
    if (result?.error) toast.error(result.error);
    else { toast.success('Вызов принят'); router.refresh(); }
  }

  async function handleComplete(id: string) {
    const result = await updateWaiterCallStatus(id, 'completed');
    if (result?.error) toast.error(result.error);
    else { toast.success('Вызов выполнен'); router.refresh(); }
  }

  async function handleCancel(id: string) {
    const result = await updateWaiterCallStatus(id, 'cancelled');
    if (result?.error) toast.error(result.error);
    else { toast('Вызов отменён'); router.refresh(); }
  }

  return (
    <Tabs defaultValue="active">
      <TabsList>
        <TabsTrigger value="active">
          Активные ({pending.length + accepted.length})
        </TabsTrigger>
        <TabsTrigger value="completed">
          Выполненные ({completed.length})
        </TabsTrigger>
        <TabsTrigger value="cancelled">
          Отменённые ({cancelled.length})
        </TabsTrigger>
      </TabsList>

      <TabsContent value="active" className="space-y-3 mt-4">
        {pending.length === 0 && accepted.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">Нет активных вызовов</p>
        ) : (
          <>
            {pending.map((call) => (
              <WaiterCallCard
                key={call.id}
                call={call}
                onAccept={handleAccept}
                onCancel={handleCancel}
              />
            ))}
            {accepted.map((call) => (
              <WaiterCallCard
                key={call.id}
                call={call}
                onComplete={handleComplete}
                onCancel={handleCancel}
              />
            ))}
          </>
        )}
      </TabsContent>

      <TabsContent value="completed" className="space-y-3 mt-4">
        {completed.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">Нет выполненных вызовов</p>
        ) : (
          completed.map((call) => <WaiterCallCard key={call.id} call={call} />)
        )}
      </TabsContent>

      <TabsContent value="cancelled" className="space-y-3 mt-4">
        {cancelled.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">Нет отменённых вызовов</p>
        ) : (
          cancelled.map((call) => <WaiterCallCard key={call.id} call={call} />)
        )}
      </TabsContent>
    </Tabs>
  );
}
