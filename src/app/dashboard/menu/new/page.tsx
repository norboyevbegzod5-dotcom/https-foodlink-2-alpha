'use client';

import { useState, useEffect } from 'react';
import { createMenuItem } from '@/app/actions/menu';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/shared/PageHeader';
import { Switch } from '@/components/ui/switch';
import { createClient } from '@/lib/supabase/client';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter, useSearchParams } from 'next/navigation';
import type { Restaurant, Branch } from '@/types/database';

interface MenuCategory {
  id: string;
  name: string;
}

export default function NewMenuItemPage() {
  const [pending, setPending] = useState(false);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [restaurantId, setRestaurantId] = useState('');
  const [branchId, setBranchId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [isSpicy, setIsSpicy] = useState(false);
  const [isAvailable, setIsAvailable] = useState(true);
  const router = useRouter();
  const searchParams = useSearchParams();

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
    async function loadCategories() {
      if (!restaurantId) { setCategories([]); setCategoryId(''); return; }
      const supabase = createClient();
      const { data } = await supabase
        .from('menu_categories')
        .select('id, name')
        .eq('restaurant_id', restaurantId)
        .eq('is_active', true)
        .order('sort_order');
      setCategories(data || []);

      const preselected = searchParams.get('category');
      if (preselected && data?.some((c) => c.id === preselected)) {
        setCategoryId(preselected);
      } else if (data?.[0]) {
        setCategoryId(data[0].id);
      } else {
        setCategoryId('');
      }
    }
    loadCategories();
  }, [restaurantId, searchParams]);

  async function handleSubmit(formData: FormData) {
    if (!restaurantId || !branchId || !categoryId) {
      toast.error('Заполните все обязательные поля');
      return;
    }
    formData.set('category_id', categoryId);
    formData.set('is_spicy', String(isSpicy));
    formData.set('is_available', String(isAvailable));
    setPending(true);
    const result = await createMenuItem(restaurantId, branchId, formData);
    if (result?.error) {
      toast.error(result.error);
      setPending(false);
    } else {
      toast.success('Блюдо добавлено!');
      router.push('/dashboard/menu');
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Новое блюдо" description="Добавьте блюдо в меню" />

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Информация о блюде</CardTitle>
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
              <Label>Категория *</Label>
              <Select value={categoryId} onValueChange={(v) => v && setCategoryId(v)}>
                <SelectTrigger><SelectValue placeholder="Выберите категорию" /></SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {categories.length === 0 && (
                <p className="text-xs text-muted-foreground">
                  Нет категорий. <a href="/dashboard/menu/category/new" className="underline text-primary">Создайте категорию</a>
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="name">Название *</Label>
              <Input id="name" name="name" required placeholder="Например: Маргарита" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Описание</Label>
              <Textarea id="description" name="description" rows={3} placeholder="Описание блюда" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="price">Цена *</Label>
                <Input id="price" name="price" type="number" step="0.01" min="0" required placeholder="50000" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="weight">Вес / объём</Label>
                <Input id="weight" name="weight" placeholder="350 г" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="ingredients">Ингредиенты</Label>
              <Textarea id="ingredients" name="ingredients" rows={2} placeholder="Томаты, моцарелла, базилик..." />
            </div>
            <div className="space-y-2">
              <Label htmlFor="image_url">Ссылка на фото</Label>
              <Input id="image_url" name="image_url" placeholder="https://..." />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sort_order">Порядок сортировки</Label>
              <Input id="sort_order" name="sort_order" type="number" defaultValue={0} />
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
              Добавить блюдо
            </Button>
          </CardContent>
        </form>
      </Card>
    </div>
  );
}
