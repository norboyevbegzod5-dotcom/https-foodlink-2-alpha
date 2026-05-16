'use client';

import { useState } from 'react';
import { createRestaurant } from '@/app/actions/restaurants';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PageHeader } from '@/components/shared/PageHeader';
import { generateSlug } from '@/lib/utils';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

export default function NewRestaurantPage() {
  const [pending, setPending] = useState(false);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const router = useRouter();

  async function handleSubmit(formData: FormData) {
    setPending(true);
    const result = await createRestaurant(formData);
    if (result?.error) {
      toast.error(result.error);
      setPending(false);
    } else {
      toast.success('Ресторан создан!');
      router.push('/dashboard/restaurants');
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Новый ресторан" description="Заполните информацию о ресторане" />

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Информация</CardTitle>
        </CardHeader>
        <form action={handleSubmit}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Название *</Label>
              <Input
                id="name"
                name="name"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setSlug(generateSlug(e.target.value));
                }}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="slug">URL-идентификатор *</Label>
              <Input
                id="slug"
                name="slug"
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                pattern="^[a-z0-9-]+$"
              />
              <p className="text-xs text-muted-foreground">Будет использоваться в ссылках: /r/{slug || '...'}</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Описание</Label>
              <Textarea id="description" name="description" rows={3} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Телефон</Label>
                <Input id="phone" name="phone" type="tel" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">Адрес</Label>
              <Input id="address" name="address" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="website">Сайт</Label>
                <Input id="website" name="website" type="url" placeholder="https://" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="google_place_id">Google Place ID</Label>
                <Input id="google_place_id" name="google_place_id" />
              </div>
            </div>
            <Button type="submit" className="w-full" disabled={pending}>
              {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Создать ресторан
            </Button>
          </CardContent>
        </form>
      </Card>
    </div>
  );
}
