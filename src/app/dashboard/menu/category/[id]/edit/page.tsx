'use client';

import { useState, useEffect } from 'react';
import { updateMenuCategory, deleteMenuCategory } from '@/app/actions/menu';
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

interface Category {
  id: string;
  name: string;
  description: string | null;
  sort_order: number;
}

export default function EditMenuCategoryPage() {
  const { id } = useParams<{ id: string }>();
  const [pending, setPending] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<Category | null>(null);
  const router = useRouter();

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data } = await supabase
        .from('menu_categories')
        .select('id, name, description, sort_order')
        .eq('id', id)
        .single();
      if (!data) { toast.error('Категория не найдена'); router.push('/dashboard/menu'); return; }
      setCategory(data);
      setLoading(false);
    }
    load();
  }, [id, router]);

  async function handleSubmit(formData: FormData) {
    setPending(true);
    const result = await updateMenuCategory(id, formData);
    if (result?.error) {
      toast.error(result.error);
      setPending(false);
    } else {
      toast.success('Категория обновлена!');
      router.push('/dashboard/menu');
    }
  }

  async function handleDelete() {
    if (!confirm('Удалить категорию и все блюда в ней?')) return;
    setDeleting(true);
    const result = await deleteMenuCategory(id);
    if (result?.error) {
      toast.error(result.error);
      setDeleting(false);
    } else {
      toast.success('Категория удалена');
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

  if (!category) return null;

  return (
    <div className="space-y-6">
      <PageHeader title="Редактировать категорию" description={category.name} />

      <Card className="max-w-2xl">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Информация о категории</CardTitle>
          <Button variant="destructive" size="sm" onClick={handleDelete} disabled={deleting}>
            {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4 mr-1" />}
            Удалить
          </Button>
        </CardHeader>
        <form action={handleSubmit}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Название категории *</Label>
              <Input id="name" name="name" required defaultValue={category.name} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Описание</Label>
              <Textarea id="description" name="description" rows={3} defaultValue={category.description || ''} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sort_order">Порядок сортировки</Label>
              <Input id="sort_order" name="sort_order" type="number" defaultValue={category.sort_order} />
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
