'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { QrCode, Users, Copy, ExternalLink } from 'lucide-react';
import type { RestaurantTable } from '@/types/database';
import { toast } from 'sonner';

interface TableCardProps {
  table: RestaurantTable & { qr_codes?: Array<{ qr_data: string }> };
  onShowQR?: (table: RestaurantTable) => void;
}

export function TableCard({ table, onShowQR }: TableCardProps) {
  const qrUrl = table.qr_codes?.[0]?.qr_data;

  const copyLink = () => {
    if (qrUrl) {
      navigator.clipboard.writeText(qrUrl);
      toast.success('Ссылка скопирована');
    }
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="pt-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
              <span className="text-lg font-bold text-primary">#{table.number}</span>
            </div>
            <div>
              <p className="font-medium">Стол №{table.number}</p>
              <div className="flex items-center gap-2 mt-0.5">
                <Badge variant="outline" className="text-xs">
                  <Users className="h-3 w-3 mr-1" />
                  {table.capacity} мест
                </Badge>
                <Badge variant={table.is_active ? 'default' : 'secondary'} className="text-xs">
                  {table.is_active ? 'Активен' : 'Неактивен'}
                </Badge>
              </div>
            </div>
          </div>
          <div className="flex gap-1">
            {qrUrl && (
              <>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={copyLink}>
                  <Copy className="h-3.5 w-3.5" />
                </Button>
                <a href={qrUrl} target="_blank" rel="noopener noreferrer">
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Button>
                </a>
              </>
            )}
            {onShowQR && (
              <Button variant="outline" size="sm" onClick={() => onShowQR(table)}>
                <QrCode className="h-3.5 w-3.5 mr-1" /> QR
              </Button>
            )}
          </div>
        </div>
        <p className="text-xs font-mono text-muted-foreground mt-2">Код: {table.code}</p>
      </CardContent>
    </Card>
  );
}
