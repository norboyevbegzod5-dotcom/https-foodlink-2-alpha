'use client';

import { useState, useEffect } from 'react';
import { updateRestaurant, deleteRestaurant } from '@/app/actions/restaurants';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/shared/PageHeader';
import { createClient } from '@/lib/supabase/client';
import { Loader2, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter, useParams } from 'next/navigation';
import type { Restaurant } from '@/types/database';

export default function EditRestaurantPage() {
  const { id } = useParams<{ id: string }>();
  const [pending, setPending] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const router = useRouter();

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data } = await supabase.from('restaurants').select('*').eq('id', id).single();
      if (!data) { toast.error('Ресторан не найден'); router.push('/dashboard/restaurants'); return; }
      setRestaurant(data);
      setLoading(false);
    }
    load();
  }, [id, router]);

  async function handleSubmit(formData: FormData) {
    setPending(true);
    const result = await updateRestaurant(id, formData);
    if (result?.error) {
      toast.error(result.error);
      setPending(false);
    } else {
      toast.success('Ресторан обновлён!');
      router.push('/dashboard/restaurants');
    }
  }

  async function handleDelete() {
    if (!confirm('Деактивировать ресторан?')) return;
    setDeleting(true);
    const result = await deleteRestaurant(id);
    if (result?.error) {
      toast.error(result.error);
      setDeleting(false);
    } else {
      toast.success('Ресторан деактивирован');
      router.push('/dashboard/restaurants');
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;
  }
  if (!restaurant) return null;

  return (
    <div className="space-y-6">
      <PageHeader title="Редактировать ресторан" description={restaurant.name} />

      <Card className="max-w-2xl">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Информация</CardTitle>
          <Button variant="destructive" size="sm" onClick={handleDelete} disabled={deleting}>
            {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4 mr-1" />}
            Удалить
          </Button>
        </CardHeader>
        <form action={handleSubmit}>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Название *</Label>
                <Input id="name" name="name" required defaultValue={restaurant.name} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="slug">Slug *</Label>
                <Input id="slug" name="slug" required defaultValue={restaurant.slug} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Описание</Label>
              <Textarea id="description" name="description" rows={3} defaultValue={restaurant.description || ''} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Телефон</Label>
                <Input id="phone" name="phone" defaultValue={restaurant.phone || ''} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" defaultValue={restaurant.email || ''} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="website">Сайт</Label>
              <Input id="website" name="website" defaultValue={restaurant.website || ''} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">Адрес</Label>
              <Input id="address" name="address" defaultValue={restaurant.address || ''} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="google_place_id">Google Place ID</Label>
              <Input id="google_place_id" name="google_place_id" defaultValue={restaurant.google_place_id || ''} placeholder="Для редиректа положительных отзывов" />
            </div>
            <Button type="submit" className="w-full" disabled={pending}>
              {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Сохранить
            </Button>
          </CardContent>
        </form>
      </Card>
    </div>
  );
}
