'use client';

import { useState } from 'react';
import { updateSubscription, createSubscription } from '@/app/actions/subscriptions';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Pencil, Plus, Loader2 } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { SUBSCRIPTION_LIMITS } from '@/types/enums';

interface Subscription {
  id: string;
  restaurant_id: string;
  plan: string;
  status: string;
  max_branches: number;
  max_tables: number;
  max_staff: number;
  started_at: string;
  expires_at: string | null;
  restaurants: { id: string; name: string } | null;
}

interface Props {
  subscriptions: Subscription[];
  restaurantsWithoutSub: { id: string; name: string }[];
}

const PLANS = [
  { value: 'basic', label: 'Basic' },
  { value: 'pro', label: 'Pro' },
  { value: 'enterprise', label: 'Enterprise' },
];

const STATUSES = [
  { value: 'active', label: 'Активна' },
  { value: 'trial', label: 'Пробная' },
  { value: 'expired', label: 'Истекла' },
  { value: 'cancelled', label: 'Отменена' },
];

const planColors: Record<string, 'default' | 'secondary' | 'outline'> = {
  basic: 'outline',
  pro: 'default',
  enterprise: 'secondary',
};

export function SubscriptionsList({ subscriptions, restaurantsWithoutSub }: Props) {
  const router = useRouter();
  const [editSub, setEditSub] = useState<Subscription | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [pending, setPending] = useState(false);

  const [plan, setPlan] = useState('basic');
  const [status, setStatus] = useState('active');
  const [maxBranches, setMaxBranches] = useState(1);
  const [maxTables, setMaxTables] = useState(10);
  const [maxStaff, setMaxStaff] = useState(5);
  const [expiresAt, setExpiresAt] = useState('');
  const [restaurantId, setRestaurantId] = useState('');

  function openEdit(sub: Subscription) {
    setEditSub(sub);
    setPlan(sub.plan);
    setStatus(sub.status);
    setMaxBranches(sub.max_branches);
    setMaxTables(sub.max_tables);
    setMaxStaff(sub.max_staff);
    setExpiresAt(sub.expires_at ? sub.expires_at.split('T')[0] : '');
  }

  function openCreate() {
    setPlan('basic');
    setStatus('active');
    setMaxBranches(1);
    setMaxTables(10);
    setMaxStaff(5);
    setExpiresAt('');
    setRestaurantId(restaurantsWithoutSub[0]?.id || '');
    setCreateOpen(true);
  }

  function applyPlanDefaults(p: string) {
    setPlan(p);
    const limits = SUBSCRIPTION_LIMITS[p as keyof typeof SUBSCRIPTION_LIMITS];
    if (limits) {
      setMaxBranches(limits.max_branches);
      setMaxTables(limits.max_tables);
      setMaxStaff(limits.max_staff);
    }
  }

  async function handleSave() {
    setPending(true);
    const data = {
      plan,
      status,
      max_branches: maxBranches,
      max_tables: maxTables,
      max_staff: maxStaff,
      expires_at: expiresAt ? new Date(expiresAt).toISOString() : null,
    };

    const result = editSub
      ? await updateSubscription(editSub.id, data)
      : await createSubscription(restaurantId, data);

    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success(editSub ? 'Подписка обновлена' : 'Подписка создана');
      setEditSub(null);
      setCreateOpen(false);
      router.refresh();
    }
    setPending(false);
  }

  const dialogOpen = !!editSub || createOpen;

  return (
    <>
      {restaurantsWithoutSub.length > 0 && (
        <Button onClick={openCreate} className="mb-4">
          <Plus className="h-4 w-4 mr-2" /> Создать подписку
        </Button>
      )}

      <div className="space-y-3">
        {subscriptions.map((sub) => (
          <Card key={sub.id}>
            <CardContent className="pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{sub.restaurants?.name || 'Ресторан'}</p>
                  <p className="text-xs text-muted-foreground">
                    Макс: {sub.max_branches} филиалов, {sub.max_tables} столов, {sub.max_staff} сотрудников
                    {sub.expires_at && ` · Истекает: ${formatDate(sub.expires_at)}`}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={planColors[sub.plan] || 'outline'}>
                    {sub.plan.toUpperCase()}
                  </Badge>
                  <Badge variant={sub.status === 'active' ? 'default' : sub.status === 'expired' ? 'destructive' : 'secondary'}>
                    {sub.status}
                  </Badge>
                  <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(sub)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={dialogOpen} onOpenChange={(v) => { if (!v) { setEditSub(null); setCreateOpen(false); } }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editSub ? `Редактировать: ${editSub.restaurants?.name}` : 'Новая подписка'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {!editSub && (
              <div className="space-y-2">
                <Label>Ресторан</Label>
                <Select value={restaurantId} onValueChange={(v) => v && setRestaurantId(v)}>
                  <SelectTrigger><SelectValue placeholder="Выберите ресторан" /></SelectTrigger>
                  <SelectContent>
                    {restaurantsWithoutSub.map((r) => (
                      <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>План</Label>
                <Select value={plan} onValueChange={(v) => v && applyPlanDefaults(v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {PLANS.map((p) => (
                      <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Статус</Label>
                <Select value={status} onValueChange={(v) => v && setStatus(v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {STATUSES.map((s) => (
                      <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-2">
                <Label>Филиалы</Label>
                <Input type="number" min={1} value={maxBranches} onChange={(e) => setMaxBranches(Number(e.target.value))} />
              </div>
              <div className="space-y-2">
                <Label>Столы</Label>
                <Input type="number" min={1} value={maxTables} onChange={(e) => setMaxTables(Number(e.target.value))} />
              </div>
              <div className="space-y-2">
                <Label>Персонал</Label>
                <Input type="number" min={1} value={maxStaff} onChange={(e) => setMaxStaff(Number(e.target.value))} />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Действует до (необязательно)</Label>
              <Input type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} />
            </div>

            <Button onClick={handleSave} className="w-full" disabled={pending}>
              {pending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {editSub ? 'Сохранить' : 'Создать'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
