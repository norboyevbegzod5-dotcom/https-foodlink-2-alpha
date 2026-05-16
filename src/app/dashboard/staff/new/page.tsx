'use client';

import { useState, useEffect } from 'react';
import { createStaff } from '@/app/actions/staff';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/shared/PageHeader';
import { STAFF_ROLES, STAFF_ROLE_LABELS } from '@/types/enums';
import { createClient } from '@/lib/supabase/client';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import type { Restaurant, Branch } from '@/types/database';

export default function NewStaffPage() {
  const [pending, setPending] = useState(false);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [restaurantId, setRestaurantId] = useState('');
  const router = useRouter();

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase.from('restaurants').select('*').eq('owner_id', user.id).eq('is_active', true);
      setRestaurants(data || []);
      if (data?.[0]) setRestaurantId(data[0].id);
    }
    load();
  }, []);

  useEffect(() => {
    async function loadBranches() {
      if (!restaurantId) return;
      const supabase = createClient();
      const { data } = await supabase.from('branches').select('*').eq('restaurant_id', restaurantId).eq('is_active', true);
      setBranches(data || []);
    }
    loadBranches();
  }, [restaurantId]);

  async function handleSubmit(formData: FormData) {
    if (!restaurantId) { toast.error('Выберите ресторан'); return; }
    setPending(true);
    const result = await createStaff(restaurantId, formData);
    if (result?.error) {
      toast.error(result.error);
      setPending(false);
    } else {
      toast.success('Сотрудник добавлен!');
      router.push('/dashboard/staff');
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Новый сотрудник" />
      <Card className="max-w-2xl">
        <CardHeader><CardTitle>Информация</CardTitle></CardHeader>
        <form action={handleSubmit}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Ресторан *</Label>
              <Select value={restaurantId} onValueChange={(v) => v && setRestaurantId(v)}>
                <SelectTrigger><SelectValue placeholder="Выберите" /></SelectTrigger>
                <SelectContent>
                  {restaurants.map((r) => <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Филиал *</Label>
              <Select name="branch_id">
                <SelectTrigger><SelectValue placeholder="Выберите филиал" /></SelectTrigger>
                <SelectContent>
                  {branches.map((b) => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="full_name">ФИО *</Label>
              <Input id="full_name" name="full_name" required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Телефон *</Label>
                <Input id="phone" name="phone" type="tel" required />
              </div>
              <div className="space-y-2">
                <Label>Роль *</Label>
                <Select name="role">
                  <SelectTrigger><SelectValue placeholder="Роль" /></SelectTrigger>
                  <SelectContent>
                    {STAFF_ROLES.map((r) => <SelectItem key={r} value={r}>{STAFF_ROLE_LABELS[r]}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="pin_code">PIN-код (для check-in)</Label>
              <Input id="pin_code" name="pin_code" maxLength={6} placeholder="4-6 цифр" />
            </div>
            <Button type="submit" className="w-full" disabled={pending}>
              {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Добавить сотрудника
            </Button>
          </CardContent>
        </form>
      </Card>
    </div>
  );
}
