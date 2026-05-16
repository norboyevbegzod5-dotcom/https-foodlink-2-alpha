import { getUserRestaurants } from '@/lib/auth/helpers';
import { getReviews } from '@/app/actions/reviews';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { ReviewCard } from '@/components/cards/ReviewCard';
import { Star } from 'lucide-react';

export default async function ReviewsPage() {
  const restaurants = await getUserRestaurants();
  const restaurantId = restaurants[0]?.id;

  if (!restaurantId) {
    return (
      <div className="space-y-6">
        <PageHeader title="Отзывы" />
        <EmptyState icon={Star} title="Нет ресторана" description="Создайте ресторан для просмотра отзывов" />
      </div>
    );
  }

  const reviews = await getReviews(restaurantId);

  const avgRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : '0';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Отзывы"
        description={`Всего: ${reviews.length} | Средний рейтинг: ${avgRating}⭐`}
      />

      {reviews.length === 0 ? (
        <EmptyState icon={Star} title="Нет отзывов" description="Отзывы появятся после сканирования QR-кода клиентами" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {reviews.map((r) => <ReviewCard key={r.id} review={r} />)}
        </div>
      )}
    </div>
  );
}
