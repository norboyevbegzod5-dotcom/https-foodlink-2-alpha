'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { saveTelegramSettings, getTelegramSettings } from '@/app/actions/telegram';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PageHeader } from '@/components/shared/PageHeader';
import { createClient } from '@/lib/supabase/client';
import { Loader2, Send, UserCheck, Download, Copy, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import type { Restaurant, Branch, TelegramSettings } from '@/types/database';

function StaffCheckInQR({ branchCode }: { branchCode: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const appUrl = typeof window !== 'undefined' ? window.location.origin : '';
  const checkInUrl = `${appUrl}/staff/check-in/${branchCode}`;

  useEffect(() => {
    let cancelled = false;
    import('qrcode').then((QRCode) => {
      if (cancelled || !canvasRef.current) return;
      QRCode.toCanvas(canvasRef.current, checkInUrl, {
        width: 220,
        margin: 2,
        color: { dark: '#000000', light: '#ffffff' },
      });
    });
    return () => { cancelled = true; };
  }, [checkInUrl]);

  const handleDownload = useCallback(async () => {
    const QRCode = await import('qrcode');
    const dataUrl = await QRCode.toDataURL(checkInUrl, {
      width: 1024,
      margin: 2,
      color: { dark: '#000000', light: '#ffffff' },
    });
    const a = document.createElement('a');
    a.download = `staff-checkin-${branchCode}.png`;
    a.href = dataUrl;
    a.click();
  }, [checkInUrl, branchCode]);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(checkInUrl);
    toast.success('Ссылка скопирована!');
  }, [checkInUrl]);

  return (
    <div className="space-y-4">
      <div className="flex justify-center">
        <canvas ref={canvasRef} className="rounded-lg border" />
      </div>
      <div className="flex items-center gap-2">
        <Input readOnly value={checkInUrl} className="text-xs font-mono" />
        <Button variant="outline" size="icon" className="flex-shrink-0" onClick={handleCopy}>
          <Copy className="h-4 w-4" />
        </Button>
      </div>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" className="flex-1" onClick={handleDownload}>
          <Download className="h-3.5 w-3.5 mr-1" /> Скачать QR
        </Button>
        <Button variant="default" size="sm" className="flex-1" asChild>
          <a href={checkInUrl} target="_blank" rel="noopener noreferrer">
            <ExternalLink className="h-3.5 w-3.5 mr-1" /> Открыть
          </a>
        </Button>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const [pending, setPending] = useState(false);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [restaurantId, setRestaurantId] = useState('');
  const [branchId, setBranchId] = useState('');
  const [settings, setSettings] = useState<TelegramSettings | null>(null);
  const [settingsLoaded, setSettingsLoaded] = useState(false);

  const selectedBranch = branches.find((b) => b.id === branchId);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase.from('restaurants').select('*').eq('owner_id', user.id).eq('is_active', true);
      setRestaurants(data || []);
      if (data?.[0]) setRestaurantId(data[0].id);
    }
    load();
  }, []);

  useEffect(() => {
    async function loadBranches() {
      if (!restaurantId) return;
      const supabase = createClient();
      const { data } = await supabase.from('branches').select('*').eq('restaurant_id', restaurantId).eq('is_active', true);
      setBranches(data || []);
      if (data?.[0]) setBranchId(data[0].id);
    }
    loadBranches();
  }, [restaurantId]);

  useEffect(() => {
    async function loadSettings() {
      if (!restaurantId || !branchId) return;
      setSettingsLoaded(false);
      const data = await getTelegramSettings(restaurantId, branchId);
      setSettings(data);
      setSettingsLoaded(true);
    }
    loadSettings();
  }, [restaurantId, branchId]);

  async function handleSubmit(formData: FormData) {
    if (!restaurantId || !branchId) { toast.error('Выберите ресторан и филиал'); return; }
    setPending(true);
    const result = await saveTelegramSettings(restaurantId, branchId, formData);
    if (result?.error) {
      toast.error(result.error);
    } else {
      toast.success('Настройки сохранены!');
    }
    setPending(false);
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Настройки" description="Telegram, Staff Check-in и конфигурация" />

      {/* Branch selector — shared between cards */}
      <Card className="max-w-2xl">
        <CardContent className="pt-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Ресторан</Label>
              <Select value={restaurantId} onValueChange={(v) => v && setRestaurantId(v)}>
                <SelectTrigger><SelectValue placeholder="Выберите" /></SelectTrigger>
                <SelectContent>
                  {restaurants.map((r) => <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Филиал</Label>
              <Select value={branchId} onValueChange={(v) => v && setBranchId(v)}>
                <SelectTrigger><SelectValue placeholder="Выберите" /></SelectTrigger>
                <SelectContent>
                  {branches.map((b) => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-2 gap-6 max-w-4xl">
        {/* Staff Check-in QR */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserCheck className="h-5 w-5" /> Staff Check-in
            </CardTitle>
            <CardDescription>
              Распечатайте QR или отправьте ссылку сотрудникам. Они сканируют и вводят PIN или телефон для отметки.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {selectedBranch?.staff_qr_code ? (
              <StaffCheckInQR branchCode={selectedBranch.staff_qr_code} />
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8">
                Выберите филиал для отображения QR-кода
              </p>
            )}
          </CardContent>
        </Card>

        {/* Telegram */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Send className="h-5 w-5" /> Telegram уведомления
            </CardTitle>
            <CardDescription>Настройте уведомления для выбранного филиала</CardDescription>
          </CardHeader>
          {!settingsLoaded ? (
            <CardContent className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </CardContent>
          ) : (
            <form action={handleSubmit} key={`form-${branchId}-${settings?.id || 'new'}`}>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="chat_id">Telegram Chat ID *</Label>
                  <Input id="chat_id" name="chat_id" required defaultValue={settings?.chat_id || ''} />
                  <p className="text-xs text-muted-foreground">Получите через @userinfobot или @getidsbot</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bot_token">Bot Token (опционально)</Label>
                  <Input id="bot_token" name="bot_token" defaultValue={settings?.bot_token || ''} placeholder="Если пусто — используется глобальный" />
                </div>

                <div className="space-y-3 pt-2">
                  {[
                    { name: 'notify_reviews', label: 'Все отзывы', defaultVal: settings?.notify_reviews ?? true },
                    { name: 'notify_negative_reviews', label: 'Негативные отзывы', defaultVal: settings?.notify_negative_reviews ?? true },
                    { name: 'notify_waiter_calls', label: 'Вызовы официанта', defaultVal: settings?.notify_waiter_calls ?? true },
                    { name: 'notify_staff_checkin', label: 'Check-in сотрудников', defaultVal: settings?.notify_staff_checkin ?? false },
                    { name: 'notify_staff_late', label: 'Опоздания', defaultVal: settings?.notify_staff_late ?? true },
                  ].map((item) => (
                    <div key={item.name} className="flex items-center justify-between">
                      <Label htmlFor={`${item.name}-${branchId}`}>{item.label}</Label>
                      <input type="hidden" name={item.name} value="false" />
                      <Switch id={`${item.name}-${branchId}`} name={item.name} defaultChecked={item.defaultVal} value="true" />
                    </div>
                  ))}
                </div>

                <Button type="submit" className="w-full" disabled={pending}>
                  {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Сохранить настройки
                </Button>
              </CardContent>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
