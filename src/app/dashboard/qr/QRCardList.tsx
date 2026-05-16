'use client';

import { useRef, useEffect, useState, useCallback } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { QrCode, ExternalLink, Eye, Download, Loader2 } from 'lucide-react';

interface QRCodeItem {
  id: string;
  qr_data: string;
  scan_count: number;
  restaurant_tables: { number: number; code: string } | null;
  branches: { name: string } | null;
}

function QRCanvas({ data, size = 200 }: { data: string; size?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let cancelled = false;
    import('qrcode').then((QRCode) => {
      if (cancelled || !canvasRef.current) return;
      QRCode.toCanvas(canvasRef.current, data, {
        width: size,
        margin: 2,
        color: { dark: '#000000', light: '#ffffff' },
      });
    });
    return () => { cancelled = true; };
  }, [data, size]);

  return <canvas ref={canvasRef} className="rounded-lg" />;
}

function QRCardItem({ qr }: { qr: QRCodeItem }) {
  const [downloading, setDownloading] = useState(false);

  const handleDownload = useCallback(async () => {
    setDownloading(true);
    try {
      const QRCode = await import('qrcode');
      const dataUrl = await QRCode.toDataURL(qr.qr_data, {
        width: 1024,
        margin: 2,
        color: { dark: '#000000', light: '#ffffff' },
      });
      const a = document.createElement('a');
      a.download = `qr-table-${(qr.restaurant_tables as { number: number } | null)?.number || 'unknown'}.png`;
      a.href = dataUrl;
      a.click();
    } catch {
      // ignore
    }
    setDownloading(false);
  }, [qr]);

  return (
    <Card>
      <CardContent className="pt-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <QrCode className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-medium text-sm">
                Стол №{(qr.restaurant_tables as { number: number } | null)?.number || '?'}
              </p>
              <p className="text-xs text-muted-foreground">
                {(qr.branches as { name: string } | null)?.name || ''}
              </p>
            </div>
          </div>
          <Badge variant="outline" className="text-xs">
            <Eye className="h-3 w-3 mr-1" />
            {qr.scan_count}
          </Badge>
        </div>

        <div className="flex justify-center py-2">
          <QRCanvas data={qr.qr_data} size={180} />
        </div>

        <p className="text-[10px] font-mono text-muted-foreground text-center truncate">{qr.qr_data}</p>

        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="flex-1" onClick={handleDownload} disabled={downloading}>
            {downloading ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> : <Download className="h-3.5 w-3.5 mr-1" />}
            Скачать PNG
          </Button>
          <Button variant="default" size="sm" className="flex-1" asChild>
            <a href={qr.qr_data} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-3.5 w-3.5 mr-1" />
              Открыть
            </a>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function QRCardList({ qrCodes }: { qrCodes: QRCodeItem[] }) {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {qrCodes.map((qr) => (
        <QRCardItem key={qr.id} qr={qr} />
      ))}
    </div>
  );
}
