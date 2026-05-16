import { getUserRestaurants } from '@/lib/auth/helpers';
import { createClient } from '@/lib/supabase/server';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { QrCode } from 'lucide-react';
import { QRCardList } from './QRCardList';

export default async function QRCodesPage() {
  const restaurants = await getUserRestaurants();
  const supabase = await createClient();
  const restaurantIds = restaurants.map((r) => r.id);

  const { data: qrCodes } = restaurantIds.length > 0
    ? await supabase
        .from('qr_codes')
        .select('*, restaurant_tables(number, code), branches(name)')
        .in('restaurant_id', restaurantIds)
        .eq('is_active', true)
        .order('created_at', { ascending: false })
    : { data: [] };

  return (
    <div className="space-y-6">
      <PageHeader title="QR Коды" description={`Всего: ${qrCodes?.length || 0}. Скачайте или протестируйте онлайн.`} />

      {!qrCodes?.length ? (
        <EmptyState icon={QrCode} title="Нет QR-кодов" description="QR-коды генерируются автоматически при создании столов" />
      ) : (
        <QRCardList qrCodes={qrCodes} />
      )}
    </div>
  );
}
