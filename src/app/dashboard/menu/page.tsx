import { formatPrice } from '@/lib/utils';
import { getUserRestaurants } from '@/lib/auth/helpers';
import { getMenuCategories } from '@/app/actions/menu';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, UtensilsCrossed, Pencil, Flame } from 'lucide-react';
import Link from 'next/link';

export default async function MenuPage() {
  const restaurants = await getUserRestaurants();
  const restaurantId = restaurants[0]?.id;

  if (!restaurantId) {
    return (
      <div className="space-y-6">
        <PageHeader title="Меню" />
        <EmptyState icon={UtensilsCrossed} title="Сначала создайте ресторан" description="Перейдите в раздел Рестораны" />
      </div>
    );
  }

  const categories = await getMenuCategories(restaurantId);

  return (
    <div className="space-y-6">
      <PageHeader title="Меню" description="Категории и блюда">
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href="/dashboard/menu/category/new">
              <Plus className="h-4 w-4 mr-2" /> Категория
            </Link>
          </Button>
          <Button asChild>
            <Link href="/dashboard/menu/new">
              <Plus className="h-4 w-4 mr-2" /> Блюдо
            </Link>
          </Button>
        </div>
      </PageHeader>

      {categories.length === 0 ? (
        <EmptyState icon={UtensilsCrossed} title="Меню пусто" description="Создайте категории и добавьте блюда">
          <Button asChild>
            <Link href="/dashboard/menu/category/new"><Plus className="h-4 w-4 mr-2" /> Создать категорию</Link>
          </Button>
        </EmptyState>
      ) : (
        <div className="space-y-8">
          {categories.map((cat) => (
            <Card key={cat.id}>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-lg">{cat.name}</CardTitle>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="icon" className="h-8 w-8" asChild>
                    <Link href={`/dashboard/menu/category/${cat.id}/edit`}>
                      <Pencil className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/dashboard/menu/new?category=${cat.id}`}>
                      <Plus className="h-3.5 w-3.5 mr-1" /> Блюдо
                    </Link>
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {cat.menu_items?.length ? (
                  <div className="space-y-3">
                    {cat.menu_items
                      .sort((a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order)
                      .map((item: { id: string; name: string; description: string | null; price: number; weight: string | null; is_spicy: boolean; is_available: boolean; image_url: string | null }) => (
                        <div key={item.id} className={`flex gap-4 p-3 rounded-lg border ${!item.is_available ? 'opacity-50' : ''}`}>
                          {item.image_url ? (
                            <img src={item.image_url} alt={item.name} className="h-16 w-16 rounded-lg object-cover flex-shrink-0" />
                          ) : (
                            <div className="h-16 w-16 rounded-lg bg-muted flex-shrink-0 flex items-center justify-center text-xl">
                              🍽️
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="font-medium text-sm flex items-center gap-1">
                                {item.name}
                                {item.is_spicy && <Flame className="h-3 w-3 text-red-500" />}
                                {!item.is_available && <Badge variant="secondary" className="text-[10px] ml-1">Скрыто</Badge>}
                              </h3>
                              <Button variant="ghost" size="icon" className="h-7 w-7 flex-shrink-0" asChild>
                                <Link href={`/dashboard/menu/${item.id}/edit`}>
                                  <Pencil className="h-3 w-3" />
                                </Link>
                              </Button>
                            </div>
                            {item.description && <p className="text-xs text-muted-foreground line-clamp-1">{item.description}</p>}
                            <div className="flex items-center gap-2 mt-1">
                              <span className="font-bold text-sm">{formatPrice(item.price)} сум</span>
                              {item.weight && <Badge variant="outline" className="text-[10px]">{item.weight}</Badge>}
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground py-4 text-center">Нет блюд в категории</p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
