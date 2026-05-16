'use client';

import { useState, useEffect } from 'react';
import { createTablesBulk } from '@/app/actions/tables';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PageHeader } from '@/components/shared/PageHeader';
import { createClient } from '@/lib/supabase/client';
import { Loader2, TableProperties } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import type { Restaurant, Branch, Hall } from '@/types/database';

export default function NewTablePage() {
  const [pending, setPending] = useState(false);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [halls, setHalls] = useState<Hall[]>([]);
  const [restaurantId, setRestaurantId] = useState('');
  const [branchId, setBranchId] = useState('');
  const [hallId, setHallId] = useState('');
  const [startNumber, setStartNumber] = useState(1);
  const [count, setCount] = useState(10);
  const [capacity, setCapacity] = useState(4);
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
      if (!restaurantId) { setBranches([]); setBranchId(''); return; }
      const supabase = createClient();
      const { data } = await supabase
        .from('branches')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .eq('is_active', true);
      setBranches(data || []);
      if (data?.[0]) setBranchId(data[0].id);
      else setBranchId('');
    }
    loadBranches();
  }, [restaurantId]);

  useEffect(() => {
    async function loadHalls() {
      if (!branchId) { setHalls([]); setHallId(''); return; }
      const supabase = createClient();
      const { data } = await supabase
        .from('halls')
        .select('*')
        .eq('branch_id', branchId)
        .eq('is_active', true)
        .order('sort_order');
      setHalls(data || []);
      if (data?.[0]) setHallId(data[0].id);
      else setHallId('');
    }
    loadHalls();
  }, [branchId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!restaurantId || !branchId || !hallId) {
      toast.error('Выберите ресторан, филиал и зал');
      return;
    }
    setPending(true);
    const result = await createTablesBulk(
      restaurantId, branchId, hallId,
      startNumber, count, capacity || undefined
    );
    if (result?.error) {
      toast.error(result.error);
      setPending(false);
    } else {
      toast.success(`Создано ${result.count} столов!`);
      router.push('/dashboard/tables');
    }
  }

  const previewTables = Array.from({ length: Math.min(count, 20) }, (_, i) => startNumber + i);

  return (
    <div className="space-y-6">
      <PageHeader title="Создать столы" description="Массовое создание столов для зала" />

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Параметры</CardTitle>
            <CardDescription>Укажите диапазон номеров и вместимость</CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Ресторан *</Label>
                <Select value={restaurantId} onValueChange={(v) => v && setRestaurantId(v)}>
                  <SelectTrigger><SelectValue placeholder="Выберите ресторан" /></SelectTrigger>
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
                  <SelectTrigger><SelectValue placeholder="Выберите филиал" /></SelectTrigger>
                  <SelectContent>
                    {branches.map((b) => (
                      <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Зал *</Label>
                <Select value={hallId} onValueChange={(v) => v && setHallId(v)}>
                  <SelectTrigger><SelectValue placeholder="Выберите зал" /></SelectTrigger>
                  <SelectContent>
                    {halls.map((h) => (
                      <SelectItem key={h.id} value={h.id}>{h.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="start">С номера</Label>
                  <Input
                    id="start" type="number" min={1}
                    value={startNumber}
                    onChange={(e) => setStartNumber(Math.max(1, +e.target.value))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="count">Количество</Label>
                  <Input
                    id="count" type="number" min={1} max={100}
                    value={count}
                    onChange={(e) => setCount(Math.min(100, Math.max(1, +e.target.value)))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="capacity">Мест</Label>
                  <Input
                    id="capacity" type="number" min={1}
                    value={capacity}
                    onChange={(e) => setCapacity(Math.max(1, +e.target.value))}
                  />
                </div>
              </div>
              <Button type="submit" className="w-full" disabled={pending}>
                {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Создать {count} {count === 1 ? 'стол' : count < 5 ? 'стола' : 'столов'}
              </Button>
            </CardContent>
          </form>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Превью</CardTitle>
            <CardDescription>
              Столы №{startNumber} — №{startNumber + count - 1}, по {capacity} мест
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-5 gap-2">
              {previewTables.map((num) => (
                <div key={num} className="flex flex-col items-center justify-center rounded-lg border p-3 text-center">
                  <TableProperties className="h-5 w-5 text-muted-foreground mb-1" />
                  <span className="font-bold text-sm">{num}</span>
                  <span className="text-[10px] text-muted-foreground">{capacity} мест</span>
                </div>
              ))}
              {count > 20 && (
                <div className="flex items-center justify-center rounded-lg border p-3 text-center col-span-5">
                  <span className="text-xs text-muted-foreground">... и ещё {count - 20}</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
