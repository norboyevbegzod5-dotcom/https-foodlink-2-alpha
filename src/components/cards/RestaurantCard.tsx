'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, Phone, Globe, MoreVertical } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { Restaurant } from '@/types/database';
import Link from 'next/link';

interface RestaurantCardProps {
  restaurant: Restaurant;
  onDelete?: (id: string) => void;
}

export function RestaurantCard({ restaurant, onDelete }: RestaurantCardProps) {
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="flex flex-row items-start justify-between pb-3">
        <div className="flex items-center gap-3">
          {restaurant.logo_url ? (
            <img src={restaurant.logo_url} alt={restaurant.name} className="h-12 w-12 rounded-lg object-cover" />
          ) : (
            <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
              <span className="text-lg font-bold text-primary">{restaurant.name[0]}</span>
            </div>
          )}
          <div>
            <CardTitle className="text-base">
              <Link href={`/dashboard?restaurant=${restaurant.id}`} className="hover:underline">
                {restaurant.name}
              </Link>
            </CardTitle>
            <Badge variant={restaurant.is_active ? 'default' : 'secondary'} className="mt-1">
              {restaurant.is_active ? 'Активен' : 'Неактивен'}
            </Badge>
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger className="inline-flex items-center justify-center rounded-md h-8 w-8 hover:bg-accent hover:text-accent-foreground">
            <MoreVertical className="h-4 w-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>
              <Link href={`/dashboard/restaurants/${restaurant.id}/edit`} className="w-full">Редактировать</Link>
            </DropdownMenuItem>
            {onDelete && (
              <DropdownMenuItem className="text-destructive" onClick={() => onDelete(restaurant.id)}>
                Удалить
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <CardContent className="space-y-2 text-sm text-muted-foreground">
        {restaurant.address && (
          <div className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5" /><span>{restaurant.address}</span></div>
        )}
        {restaurant.phone && (
          <div className="flex items-center gap-2"><Phone className="h-3.5 w-3.5" /><span>{restaurant.phone}</span></div>
        )}
        {restaurant.website && (
          <div className="flex items-center gap-2"><Globe className="h-3.5 w-3.5" /><span className="truncate">{restaurant.website}</span></div>
        )}
      </CardContent>
    </Card>
  );
}
