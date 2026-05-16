import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star, User } from 'lucide-react';
import type { Review } from '@/types/database';
import { formatDateTime } from '@/lib/utils';

function Stars({ count }: { count: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`h-4 w-4 ${i <= count ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
        />
      ))}
    </div>
  );
}

export function ReviewCard({ review }: { review: Review }) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center">
              <User className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-medium">{review.customer_name || 'Гость'}</p>
              <p className="text-xs text-muted-foreground">{formatDateTime(review.created_at)}</p>
            </div>
          </div>
          <Badge variant={review.sentiment === 'negative' ? 'destructive' : 'default'}>
            {review.sentiment === 'negative' ? 'Негативный' : 'Позитивный'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="flex items-center gap-4">
          <div>
            <p className="text-xs text-muted-foreground">Общая</p>
            <Stars count={review.rating} />
          </div>
          {review.food_rating && (
            <div>
              <p className="text-xs text-muted-foreground">Еда</p>
              <Stars count={review.food_rating} />
            </div>
          )}
          {review.service_rating && (
            <div>
              <p className="text-xs text-muted-foreground">Сервис</p>
              <Stars count={review.service_rating} />
            </div>
          )}
        </div>
        {review.comment && (
          <p className="text-sm text-muted-foreground">{review.comment}</p>
        )}
      </CardContent>
    </Card>
  );
}
