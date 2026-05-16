'use client';

import { useState, useEffect } from 'react';
import { updateMenuItem, deleteMenuItem } from '@/app/actions/menu';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/shared/PageHeader';
import { Switch } from '@/components/ui/switch';
import { createClient } from '@/lib/supabase/client';
import { Loader2, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter, useParams } from 'next/navigation';
import type { MenuItem } from '@/types/database';

interface MenuCategory {
  id: string;
  name: string;
}

export default function EditMenuItemPage() {
  const { id } = useParams<{ id: string }>();
  const [pending, setPending] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [item, setItem] = useState<MenuItem | null>(null);
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [categoryId, setCategoryId] = useState('');
  const [isSpicy, setIsSpicy] = useState(false);
  const [isAvailable, setIsAvailable] = useState(true);
  const router = useRouter();

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data } = await supabase
        .from('menu_items')
        .select('*')
        .eq('id', id)
        .single();
      if (!data) { toast.error('Блюдо не найдено'); router.push('/dashboard/menu'); return; }
      setItem(data);
      setCategoryId(data.category_id);
      setIsSpicy(data.is_spicy);
      setIsAvailable(data.is_available);

      const { data: cats } = await supabase
        .from('menu_categories')
        .select('id, name')
        .eq('restaurant_id', data.restaurant_id)
        .eq('is_active', true)
        .order('sort_order');
      setCategories(cats || []);
      setLoading(false);
    }
    load();
  }, [id, router]);

  async function handleSubmit(formData: FormData) {
    formData.set('category_id', categoryId);
    formData.set('is_spicy', String(isSpicy));
    formData.set('is_available', String(isAvailable));
    setPending(true);
    const result = await updateMenuItem(id, formData);
    if (result?.error) {
      toast.error(result.error);
      setPending(false);
    } else {
      toast.success('Блюдо обновлено!');
      router.push('/dashboard/menu');
    }
  }

  async function handleDelete() {
    if (!confirm('Удалить блюдо?')) return;
    setDeleting(true);
    const result = await deleteMenuItem(id);
    if (result?.error) {
      toast.error(result.error);
      setDeleting(false);
    } else {
      toast.success('Блюдо удалено');
      router.push('/dashboard/menu');
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!item) return null;

  return (
    <div className="space-y-6">
      <PageHeader title="Редактировать блюдо" description={item.name} />

      <Card className="max-w-2xl">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Информация о блюде</CardTitle>
          <Button variant="destructive" size="sm" onClick={handleDelete} disabled={deleting}>
            {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4 mr-1" />}
            Удалить
          </Button>
        </CardHeader>
        <form action={handleSubmit}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Категория *</Label>
              <Select value={categoryId} onValueChange={(v) => v && setCategoryId(v)}>
                <SelectTrigger><SelectValue placeholder="Выберите категорию" /></SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="name">Название *</Label>
              <Input id="name" name="name" required defaultValue={item.name} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Описание</Label>
              <Textarea id="description" name="description" rows={3} defaultValue={item.description || ''} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="price">Цена *</Label>
                <Input id="price" name="price" type="number" step="0.01" min="0" required defaultValue={item.price} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="weight">Вес / объём</Label>
                <Input id="weight" name="weight" defaultValue={item.weight || ''} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="ingredients">Ингредиенты</Label>
              <Textarea id="ingredients" name="ingredients" rows={2} defaultValue={item.ingredients || ''} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="image_url">Ссылка на фото</Label>
              <Input id="image_url" name="image_url" defaultValue={item.image_url || ''} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sort_order">Порядок сортировки</Label>
              <Input id="sort_order" name="sort_order" type="number" defaultValue={item.sort_order} />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="is_spicy">Острое</Label>
              <Switch id="is_spicy" checked={isSpicy} onCheckedChange={setIsSpicy} />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="is_available">Доступно</Label>
              <Switch id="is_available" checked={isAvailable} onCheckedChange={setIsAvailable} />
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
