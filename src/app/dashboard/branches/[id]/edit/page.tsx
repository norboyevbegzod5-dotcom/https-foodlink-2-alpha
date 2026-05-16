'use client';

import { useState, useEffect } from 'react';
import { updateBranch, deleteBranch } from '@/app/actions/branches';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/shared/PageHeader';
import { createClient } from '@/lib/supabase/client';
import { Loader2, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter, useParams } from 'next/navigation';
import type { Branch } from '@/types/database';

export default function EditBranchPage() {
  const { id } = useParams<{ id: string }>();
  const [pending, setPending] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [branch, setBranch] = useState<Branch | null>(null);
  const router = useRouter();

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data } = await supabase.from('branches').select('*').eq('id', id).single();
      if (!data) { toast.error('Филиал не найден'); router.push('/dashboard/branches'); return; }
      setBranch(data);
      setLoading(false);
    }
    load();
  }, [id, router]);

  async function handleSubmit(formData: FormData) {
    setPending(true);
    const result = await updateBranch(id, formData);
    if (result?.error) {
      toast.error(result.error);
      setPending(false);
    } else {
      toast.success('Филиал обновлён!');
      router.push('/dashboard/branches');
    }
  }

  async function handleDelete() {
    if (!confirm('Деактивировать филиал?')) return;
    setDeleting(true);
    const result = await deleteBranch(id);
    if (result?.error) {
      toast.error(result.error);
      setDeleting(false);
    } else {
      toast.success('Филиал деактивирован');
      router.push('/dashboard/branches');
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;
  }
  if (!branch) return null;

  return (
    <div className="space-y-6">
      <PageHeader title="Редактировать филиал" description={branch.name} />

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
                <Input id="name" name="name" required defaultValue={branch.name} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="slug">Slug *</Label>
                <Input id="slug" name="slug" required defaultValue={branch.slug} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">Адрес</Label>
              <Input id="address" name="address" defaultValue={branch.address || ''} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Телефон</Label>
              <Input id="phone" name="phone" defaultValue={branch.phone || ''} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="work_start_time">Начало работы</Label>
                <Input id="work_start_time" name="work_start_time" type="time" defaultValue={branch.work_start_time || '09:00'} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="work_end_time">Конец работы</Label>
                <Input id="work_end_time" name="work_end_time" type="time" defaultValue={branch.work_end_time || '23:00'} />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="weekly_hours_target">Норма часов в неделю</Label>
              <Input id="weekly_hours_target" name="weekly_hours_target" type="number" min={1} max={168} defaultValue={branch.weekly_hours_target || 40} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="latitude">Широта</Label>
                <Input id="latitude" name="latitude" type="number" step="any" defaultValue={branch.latitude || ''} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="longitude">Долгота</Label>
                <Input id="longitude" name="longitude" type="number" step="any" defaultValue={branch.longitude || ''} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="check_in_radius_meters">Радиус check-in (м)</Label>
                <Input id="check_in_radius_meters" name="check_in_radius_meters" type="number" min={50} max={5000} defaultValue={branch.check_in_radius_meters || 500} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="timezone">Часовой пояс</Label>
                <Input id="timezone" name="timezone" defaultValue={branch.timezone || 'Asia/Tashkent'} />
              </div>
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
