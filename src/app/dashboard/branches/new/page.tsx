'use client';

import { useState, useEffect } from 'react';
import { createBranch } from '@/app/actions/branches';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/shared/PageHeader';
import { generateSlug } from '@/lib/utils';
import { createClient } from '@/lib/supabase/client';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import type { Restaurant } from '@/types/database';

export default function NewBranchPage() {
  const [pending, setPending] = useState(false);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [restaurantId, setRestaurantId] = useState('');
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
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

  async function handleSubmit(formData: FormData) {
    if (!restaurantId) { toast.error('Выберите ресторан'); return; }
    setPending(true);
    const result = await createBranch(restaurantId, formData);
    if (result?.error) {
      toast.error(result.error);
      setPending(false);
    } else {
      toast.success('Филиал создан!');
      router.push('/dashboard/branches');
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Новый филиал" />
      <Card className="max-w-2xl">
        <CardHeader><CardTitle>Информация</CardTitle></CardHeader>
        <form action={handleSubmit}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Ресторан *</Label>
              <Select value={restaurantId} onValueChange={(v) => v && setRestaurantId(v)}>
                <SelectTrigger><SelectValue placeholder="Выберите ресторан" /></SelectTrigger>
                <SelectContent>
                  {restaurants.map((r) => <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="name">Название *</Label>
              <Input id="name" name="name" required value={name} onChange={(e) => { setName(e.target.value); setSlug(generateSlug(e.target.value)); }} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="slug">URL-идентификатор *</Label>
              <Input id="slug" name="slug" required value={slug} onChange={(e) => setSlug(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">Адрес</Label>
              <Input id="address" name="address" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Телефон</Label>
                <Input id="phone" name="phone" type="tel" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="timezone">Часовой пояс</Label>
                <Input id="timezone" name="timezone" defaultValue="Asia/Tashkent" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="work_start_time">Начало работы</Label>
                <Input id="work_start_time" name="work_start_time" type="time" defaultValue="09:00" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="work_end_time">Конец работы</Label>
                <Input id="work_end_time" name="work_end_time" type="time" defaultValue="23:00" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="weekly_hours_target">Норма часов в неделю</Label>
              <Input id="weekly_hours_target" name="weekly_hours_target" type="number" min={1} max={168} defaultValue={40} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="latitude">Широта</Label>
                <Input id="latitude" name="latitude" type="number" step="any" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="longitude">Долгота</Label>
                <Input id="longitude" name="longitude" type="number" step="any" />
              </div>
            </div>
            <Button type="submit" className="w-full" disabled={pending}>
              {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Создать филиал
            </Button>
          </CardContent>
        </form>
      </Card>
    </div>
  );
}
