'use client';

import { formatPrice } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2, Flame } from 'lucide-react';
import type { MenuItem } from '@/types/database';

interface MenuItemCardProps {
  item: MenuItem;
  onToggleAvailability?: (id: string, available: boolean) => void;
  onEdit?: (item: MenuItem) => void;
  onDelete?: (id: string) => void;
  isPublic?: boolean;
}

export function MenuItemCard({ item, onToggleAvailability, onEdit, onDelete, isPublic }: MenuItemCardProps) {
  return (
    <Card className={`overflow-hidden ${!item.is_available ? 'opacity-60' : ''}`}>
      <div className="flex gap-4 p-4">
        {item.image_url ? (
          <img
            src={item.image_url}
            alt={item.name}
            className="h-20 w-20 rounded-lg object-cover flex-shrink-0"
          />
        ) : (
          <div className="h-20 w-20 rounded-lg bg-muted flex-shrink-0 flex items-center justify-center text-2xl">
            🍽️
          </div>
        )}
        <CardContent className="p-0 flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-medium flex items-center gap-1.5">
                {item.name}
                {item.is_spicy && <Flame className="h-3.5 w-3.5 text-red-500" />}
              </h3>
              {item.description && (
                <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{item.description}</p>
              )}
            </div>
            {!isPublic && (
              <div className="flex items-center gap-1">
                {onEdit && (
                  <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onEdit(item)}>
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                )}
                {onDelete && (
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => onDelete(item.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
            )}
          </div>
          <div className="flex items-center justify-between mt-2">
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg">{formatPrice(item.price)} сум</span>
              {item.weight && (
                <Badge variant="outline" className="text-xs">{item.weight}</Badge>
              )}
            </div>
            {!isPublic && onToggleAvailability && (
              <Switch
                checked={item.is_available}
                onCheckedChange={(checked) => onToggleAvailability(item.id, checked)}
              />
            )}
          </div>
        </CardContent>
      </div>
    </Card>
  );
}
