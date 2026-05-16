'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Bell, Check, X, Clock, Loader2 } from 'lucide-react';
import { formatDateTime } from '@/lib/utils';
import { useState } from 'react';

interface WaiterCallCardProps {
  call: {
    id: string;
    status: string;
    created_at: string;
    completed_at: string | null;
    restaurant_tables?: { number: number } | null;
    halls?: { name: string } | null;
    staff?: { full_name: string } | null;
  };
  onAccept?: (id: string) => Promise<void>;
  onComplete?: (id: string) => Promise<void>;
  onCancel?: (id: string) => Promise<void>;
}

const statusLabels: Record<string, string> = {
  pending: 'Ожидает',
  accepted: 'Принят',
  completed: 'Выполнен',
  cancelled: 'Отменён',
};

const statusVariants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  pending: 'destructive',
  accepted: 'default',
  completed: 'secondary',
  cancelled: 'outline',
};

function getElapsedText(createdAt: string, completedAt: string | null): string {
  const end = completedAt ? new Date(completedAt) : new Date();
  const diffMs = end.getTime() - new Date(createdAt).getTime();
  const mins = Math.floor(diffMs / 60000);
  const secs = Math.floor((diffMs % 60000) / 1000);
  if (mins > 0) return `${mins} мин ${secs} сек`;
  return `${secs} сек`;
}

export function WaiterCallCard({ call, onAccept, onComplete, onCancel }: WaiterCallCardProps) {
  const [loading, setLoading] = useState('');

  async function handle(action: ((id: string) => Promise<void>) | undefined, type: string) {
    if (!action) return;
    setLoading(type);
    await action(call.id);
    setLoading('');
  }

  const responseTime = call.status === 'completed' && call.completed_at
    ? getElapsedText(call.created_at, call.completed_at)
    : null;

  return (
    <Card className={call.status === 'pending' ? 'border-destructive/50 bg-destructive/5' : ''}>
      <CardContent className="pt-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={`rounded-full p-2 ${call.status === 'pending' ? 'bg-destructive/10 text-destructive animate-pulse' : 'bg-muted'}`}>
              <Bell className="h-4 w-4" />
            </div>
            <div>
              <p className="font-medium">
                Стол №{call.restaurant_tables?.number || '—'}
              </p>
              <p className="text-xs text-muted-foreground">
                {call.halls?.name || 'Зал'} &middot; {formatDateTime(call.created_at)}
              </p>
              {call.staff && (
                <p className="text-xs text-muted-foreground mt-0.5">
                  Назначен: {call.staff.full_name}
                </p>
              )}
              {call.status === 'pending' && (
                <p className="text-xs text-orange-600 mt-0.5 flex items-center gap-1">
                  <Clock className="h-3 w-3" /> Ждёт: {getElapsedText(call.created_at, null)}
                </p>
              )}
              {responseTime && (
                <p className="text-xs text-green-600 mt-0.5 flex items-center gap-1">
                  <Clock className="h-3 w-3" /> Время реакции: {responseTime}
                </p>
              )}
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <Badge variant={statusVariants[call.status]}>
              {statusLabels[call.status]}
            </Badge>
            {call.status === 'pending' && (onAccept || onCancel) && (
              <div className="flex gap-1">
                {onAccept && (
                  <Button size="sm" variant="outline" disabled={!!loading} onClick={() => handle(onAccept, 'accept')}>
                    {loading === 'accept' ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> : <Check className="h-3.5 w-3.5 mr-1" />}
                    Принять
                  </Button>
                )}
                {onCancel && (
                  <Button size="sm" variant="ghost" disabled={!!loading} onClick={() => handle(onCancel, 'cancel')}>
                    {loading === 'cancel' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <X className="h-3.5 w-3.5" />}
                  </Button>
                )}
              </div>
            )}
            {call.status === 'accepted' && onComplete && (
              <Button size="sm" disabled={!!loading} onClick={() => handle(onComplete, 'complete')}>
                {loading === 'complete' ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> : <Check className="h-3.5 w-3.5 mr-1" />}
                Выполнено
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
