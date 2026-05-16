'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/shared/PageHeader';
import { createClient } from '@/lib/supabase/client';
import { Loader2, Pencil, MapPin, Phone, DoorOpen, TableProperties, Users } from 'lucide-react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import type { Branch } from '@/types/database';

export default function BranchDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [branch, setBranch] = useState<Branch | null>(null);
  const [hallsCount, setHallsCount] = useState(0);
  const [tablesCount, setTablesCount] = useState(0);
  const [staffCount, setStaffCount] = useState(0);
  const router = useRouter();

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data } = await supabase.from('branches').select('*').eq('id', id).single();
      if (!data) { router.push('/dashboard/branches'); return; }
      setBranch(data);

      const [halls, tables, staff] = await Promise.all([
        supabase.from('halls').select('id', { count: 'exact', head: true }).eq('branch_id', id).eq('is_active', true),
        supabase.from('restaurant_tables').select('id', { count: 'exact', head: true }).eq('branch_id', id).eq('is_active', true),
        supabase.from('staff').select('id', { count: 'exact', head: true }).eq('branch_id', id).eq('is_active', true),
      ]);
      setHallsCount(halls.count || 0);
      setTablesCount(tables.count || 0);
      setStaffCount(staff.count || 0);
      setLoading(false);
    }
    load();
  }, [id, router]);

  if (loading) {
    return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;
  }
  if (!branch) return null;

  return (
    <div className="space-y-6">
      <PageHeader title={branch.name} description="Обзор филиала">
        <Button variant="outline" asChild>
          <Link href={`/dashboard/branches/${id}/edit`}>
            <Pencil className="h-4 w-4 mr-2" /> Редактировать
          </Link>
        </Button>
      </PageHeader>

      <div className="grid sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
              <DoorOpen className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{hallsCount}</p>
              <p className="text-xs text-muted-foreground">Залов</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center">
              <TableProperties className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{tablesCount}</p>
              <p className="text-xs text-muted-foreground">Столов</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-purple-100 flex items-center justify-center">
              <Users className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{staffCount}</p>
              <p className="text-xs text-muted-foreground">Сотрудников</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Информация</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Slug</span>
            <span className="font-mono">{branch.slug}</span>
          </div>
          {branch.address && (
            <div className="flex justify-between">
              <span className="text-muted-foreground flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> Адрес</span>
              <span>{branch.address}</span>
            </div>
          )}
          {branch.phone && (
            <div className="flex justify-between">
              <span className="text-muted-foreground flex items-center gap-1"><Phone className="h-3.5 w-3.5" /> Телефон</span>
              <span>{branch.phone}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-muted-foreground">Радиус check-in</span>
            <span>{branch.check_in_radius_meters || 500} м</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Часовой пояс</span>
            <span>{branch.timezone || 'Asia/Tashkent'}</span>
          </div>
          {branch.staff_qr_code && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Staff QR код</span>
              <Badge variant="outline" className="font-mono">{branch.staff_qr_code}</Badge>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-muted-foreground">Статус</span>
            <Badge variant={branch.is_active ? 'default' : 'secondary'}>
              {branch.is_active ? 'Активен' : 'Неактивен'}
            </Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
