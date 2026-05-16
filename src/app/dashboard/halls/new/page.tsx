'use client';

import { useState, useEffect } from 'react';
import { createHall } from '@/app/actions/halls';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/shared/PageHeader';
import { createClient } from '@/lib/supabase/client';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import type { Restaurant, Branch } from '@/types/database';

export default function NewHallPage() {
  const [pending, setPending] = useState(false);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [restaurantId, setRestaurantId] = useState('');
  const [branchId, setBranchId] = useState('');
  const router = useRouter();

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from('restaurants')
        .select('*')
        .eq('owner_id', user.id)
        .eq('is_active', true);
      setRestaurants(data || []);
      if (data?.[0]) setRestaurantId(data[0].id);
    }
    load();
  }, []);

  useEffect(() => {
    async function loadBranches() {
      if (!restaurantId) return;
      const supabase = createClient();
      const { data } = await supabase
        .from('branches')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .eq('is_active', true);
      setBranches(data || []);
      if (data?.[0]) setBranchId(data[0].id);
    }
    loadBranches();
  }, [restaurantId]);

  async function handleSubmit(formData: FormData) {
    if (!restaurantId || !branchId) {
      toast.error('Выберите ресторан и филиал');
      return;
    }
    setPending(true);
    const result = await createHall(restaurantId, branchId, formData);
    if (result?.error) {
      toast.error(result.error);
      setPending(false);
    } else {
      toast.success('Зал создан!');
      router.push('/dashboard/halls');
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Новый зал" description="Добавьте зал к филиалу" />

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Информация</CardTitle>
        </CardHeader>
        <form action={handleSubmit}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Ресторан *</Label>
              <Select value={restaurantId} onValueChange={(v) => v && setRestaurantId(v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Выберите ресторан" />
                </SelectTrigger>
                <SelectContent>
                  {restaurants.map((r) => (
                    <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Филиал *</Label>
              <Select value={branchId} onValueChange={(v) => v && setBranchId(v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Выберите филиал" />
                </SelectTrigger>
                <SelectContent>
                  {branches.map((b) => (
                    <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="name">Название зала *</Label>
              <Input id="name" name="name" required placeholder="Например: Основной зал" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Описание</Label>
              <Textarea id="description" name="description" rows={3} placeholder="Описание зала" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="floor">Этаж</Label>
                <Input id="floor" name="floor" type="number" defaultValue={1} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sort_order">Порядок сортировки</Label>
                <Input id="sort_order" name="sort_order" type="number" defaultValue={0} />
              </div>
            </div>
            <Button type="submit" className="w-full" disabled={pending}>
              {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Создать зал
            </Button>
          </CardContent>
        </form>
      </Card>
    </div>
  );
}
