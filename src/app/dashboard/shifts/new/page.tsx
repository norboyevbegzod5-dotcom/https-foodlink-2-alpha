'use client';

import { useState, useEffect } from 'react';
import { createShift } from '@/app/actions/shifts';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/shared/PageHeader';
import { createClient } from '@/lib/supabase/client';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import type { Restaurant, Branch } from '@/types/database';

interface StaffMember {
  id: string;
  full_name: string;
  role: string;
}

export default function NewShiftPage() {
  const [pending, setPending] = useState(false);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [staffList, setStaffList] = useState<StaffMember[]>([]);
  const [restaurantId, setRestaurantId] = useState('');
  const [branchId, setBranchId] = useState('');
  const [staffId, setStaffId] = useState('');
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
    async function loadStaff() {
      if (!branchId) { setStaffList([]); setStaffId(''); return; }
      const supabase = createClient();
      const { data } = await supabase
        .from('staff')
        .select('id, full_name, role')
        .eq('branch_id', branchId)
        .eq('is_active', true)
        .order('full_name');
      setStaffList(data || []);
      if (data?.[0]) setStaffId(data[0].id);
      else setStaffId('');
    }
    loadStaff();
  }, [branchId]);

  const today = new Date().toISOString().split('T')[0];

  async function handleSubmit(formData: FormData) {
    if (!restaurantId || !branchId || !staffId) {
      toast.error('Заполните все обязательные поля');
      return;
    }
    formData.set('staff_id', staffId);
    setPending(true);
    const result = await createShift(restaurantId, branchId, formData);
    if (result?.error) {
      toast.error(result.error);
      setPending(false);
    } else {
      toast.success('Смена создана!');
      router.push('/dashboard/shifts');
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Новая смена" description="Назначьте смену сотруднику" />

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Информация о смене</CardTitle>
        </CardHeader>
        <form action={handleSubmit}>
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
              <Label>Сотрудник *</Label>
              <Select value={staffId} onValueChange={(v) => v && setStaffId(v)}>
                <SelectTrigger><SelectValue placeholder="Выберите сотрудника" /></SelectTrigger>
                <SelectContent>
                  {staffList.map((s) => (
                    <SelectItem key={s.id} value={s.id}>{s.full_name} ({s.role})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {staffList.length === 0 && branchId && (
                <p className="text-xs text-muted-foreground">
                  Нет сотрудников. <a href="/dashboard/staff/new" className="underline text-primary">Добавьте сотрудника</a>
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="shift_date">Дата *</Label>
              <Input id="shift_date" name="shift_date" type="date" required defaultValue={today} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="start_time">Начало *</Label>
                <Input id="start_time" name="start_time" type="time" required defaultValue="09:00" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="end_time">Конец *</Label>
                <Input id="end_time" name="end_time" type="time" required defaultValue="18:00" />
              </div>
            </div>
            <Button type="submit" className="w-full" disabled={pending}>
              {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Создать смену
            </Button>
          </CardContent>
        </form>
      </Card>
    </div>
  );
}
