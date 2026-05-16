'use client';

import { useState, useRef, useEffect } from 'react';
import { formatPrice } from '@/lib/utils';
import { createReview } from '@/app/actions/reviews';
import { createWaiterCall } from '@/app/actions/waiter-calls';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import {
  Star,
  Search,
  Bell,
  MessageSquare,
  MapPin,
  Phone,
  Flame,
  ExternalLink,
  Loader2,
  Check,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import type { Restaurant, Branch, RestaurantTable, MenuCategory, MenuItem } from '@/types/database';

interface Props {
  restaurant: Restaurant;
  branch: Branch;
  table: RestaurantTable;
  hallId: string | null;
  hallName: string;
  categories: (MenuCategory & { menu_items: MenuItem[] })[];
  reviews: Array<{ rating: number; comment: string | null; customer_name: string | null; created_at: string }>;
}

function StarRating({ value, onChange, size = 'lg' }: { value: number; onChange: (v: number) => void; size?: 'sm' | 'lg' }) {
  const cls = size === 'sm' ? 'h-4 w-4' : 'h-8 w-8';
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <button key={i} type="button" onClick={() => onChange(i)}>
          <Star className={`${cls} transition-colors ${i <= value ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
        </button>
      ))}
    </div>
  );
}

function StarsDisplay({ rating, className = 'h-3.5 w-3.5' }: { rating: number; className?: string }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star key={s} className={`${className} ${s <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}`} />
      ))}
    </div>
  );
}

// ─── Item Detail Sheet ───────────────────────────────────────

function MenuItemDetailSheet({ item, open, onClose }: { item: MenuItem | null; open: boolean; onClose: () => void }) {
  if (!item) return null;

  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent side="bottom" className="h-[85vh] rounded-t-3xl p-0 overflow-y-auto">
        {/* Hero image */}
        <div className="relative w-full h-56 bg-muted">
          {item.image_url ? (
            <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-6xl bg-gradient-to-br from-orange-50 to-amber-50">
              🍽️
            </div>
          )}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 h-8 w-8 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/60 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        <div className="px-5 py-5 space-y-4">
          <div>
            <h2 className="text-xl font-bold flex items-center gap-2">
              {item.name}
              {item.is_spicy && <Flame className="h-5 w-5 text-red-500" />}
            </h2>
            <p className="text-lg font-bold text-primary mt-1">
              {formatPrice(item.price)} сум
            </p>
          </div>

          {item.description && (
            <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
          )}

          {item.ingredients && (
            <div>
              <h3 className="text-sm font-semibold mb-1">Состав</h3>
              <p className="text-sm text-muted-foreground">{item.ingredients}</p>
            </div>
          )}

          <div className="flex items-center gap-3 flex-wrap">
            {item.weight && (
              <Badge variant="secondary" className="text-sm px-3 py-1">{item.weight}</Badge>
            )}
            {item.is_spicy && (
              <Badge variant="outline" className="text-sm px-3 py-1 border-red-200 text-red-600">
                <Flame className="h-3.5 w-3.5 mr-1" /> Острое
              </Badge>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

// ─── Menu Item Grid Card ─────────────────────────────────────

function MenuItemGridCard({ item, onTap }: { item: MenuItem; onTap: (item: MenuItem) => void }) {
  return (
    <button
      onClick={() => onTap(item)}
      className="text-left w-full rounded-2xl bg-card border shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      <div className="aspect-square w-full bg-muted relative overflow-hidden">
        {item.image_url ? (
          <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl bg-gradient-to-br from-orange-50 to-amber-50">
            🍽️
          </div>
        )}
        {item.is_spicy && (
          <div className="absolute top-2 right-2 h-6 w-6 rounded-full bg-red-500 flex items-center justify-center">
            <Flame className="h-3.5 w-3.5 text-white" />
          </div>
        )}
      </div>
      <div className="p-3 space-y-1">
        <h3 className="font-semibold text-sm line-clamp-2 leading-tight">{item.name}</h3>
        <p className="font-bold text-primary text-sm">{formatPrice(item.price)} сум</p>
        {item.weight && (
          <span className="text-[11px] text-muted-foreground">{item.weight}</span>
        )}
      </div>
    </button>
  );
}

// ─── Menu Item Search Row ────────────────────────────────────

function MenuItemSearchRow({ item, onTap }: { item: MenuItem; onTap: (item: MenuItem) => void }) {
  return (
    <button
      onClick={() => onTap(item)}
      className="w-full text-left flex gap-3 p-3 rounded-2xl bg-card border shadow-sm hover:shadow-md transition-all active:scale-[0.99]"
    >
      {item.image_url ? (
        <img src={item.image_url} alt={item.name} className="h-20 w-20 rounded-xl object-cover flex-shrink-0" />
      ) : (
        <div className="h-20 w-20 rounded-xl bg-gradient-to-br from-orange-50 to-amber-50 flex-shrink-0 flex items-center justify-center text-2xl">
          🍽️
        </div>
      )}
      <div className="flex-1 min-w-0 py-0.5">
        <h3 className="font-semibold text-sm flex items-center gap-1">
          {item.name}
          {item.is_spicy && <Flame className="h-3.5 w-3.5 text-red-500" />}
        </h3>
        {item.description && (
          <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{item.description}</p>
        )}
        <p className="font-bold text-primary text-sm mt-1.5">{formatPrice(item.price)} сум</p>
      </div>
    </button>
  );
}

// ─── Main Component ──────────────────────────────────────────

export function PublicMenuClient({ restaurant, branch, table, hallId, hallName, categories, reviews }: Props) {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState(categories[0]?.id || '');
  const [reviewOpen, setReviewOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [foodRating, setFoodRating] = useState(5);
  const [serviceRating, setServiceRating] = useState(5);
  const [pending, setPending] = useState(false);
  const [waiterPending, setWaiterPending] = useState(false);
  const [waiterCalled, setWaiterCalled] = useState(false);
  const [reviewSent, setReviewSent] = useState(false);
  const [sentiment, setSentiment] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const categoryRef = useRef<HTMLDivElement>(null);

  const filteredItems = search
    ? categories.flatMap((c) =>
        c.menu_items.filter((item) =>
          item.name.toLowerCase().includes(search.toLowerCase()) ||
          item.description?.toLowerCase().includes(search.toLowerCase())
        )
      )
    : [];

  const activeItems = categories.find((c) => c.id === activeCategory)?.menu_items || [];

  useEffect(() => {
    if (categoryRef.current) {
      const active = categoryRef.current.querySelector('[data-active="true"]');
      if (active) active.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [activeCategory]);

  async function handleCallWaiter() {
    setWaiterPending(true);
    const result = await createWaiterCall(restaurant.id, branch.id, table.id, hallId);
    if (result?.error) {
      toast.error(result.error);
    } else {
      setWaiterCalled(true);
      toast.success('Официант вызван!');
    }
    setWaiterPending(false);
  }

  async function handleReview(formData: FormData) {
    setPending(true);
    formData.set('rating', rating.toString());
    formData.set('food_rating', foodRating.toString());
    formData.set('service_rating', serviceRating.toString());

    const result = await createReview(restaurant.id, branch.id, table.id, hallId, formData);
    if (result?.error) {
      toast.error(result.error);
    } else {
      setReviewSent(true);
      setSentiment(result.sentiment || null);
      setReviewOpen(false);
      toast.success('Спасибо за отзыв!');
    }
    setPending(false);
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50/40 to-background">
      {/* ── Header ─────────────────────────────────────────── */}
      <header className="sticky top-0 z-50">
        {/* Cover / Gradient banner */}
        <div className="relative">
          {restaurant.cover_url ? (
            <div className="h-28 w-full overflow-hidden">
              <img src={restaurant.cover_url} alt="" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-background" />
            </div>
          ) : (
            <div className="h-20 w-full bg-gradient-to-br from-primary/10 via-orange-100/60 to-amber-50" />
          )}

          {/* Restaurant info overlaid */}
          <div className="absolute bottom-0 left-0 right-0 translate-y-1/2 px-4">
            <div className="flex items-center gap-3">
              {restaurant.logo_url ? (
                <img
                  src={restaurant.logo_url}
                  alt={restaurant.name}
                  className="h-14 w-14 rounded-2xl object-cover border-2 border-background shadow-lg"
                />
              ) : (
                <div className="h-14 w-14 rounded-2xl bg-background border-2 border-background shadow-lg flex items-center justify-center text-xl font-bold text-primary">
                  {restaurant.name[0]}
                </div>
              )}
              <div className={restaurant.cover_url ? 'text-white drop-shadow-sm' : ''}>
                <h1 className="font-bold text-lg leading-tight">{restaurant.name}</h1>
                <p className={`text-xs ${restaurant.cover_url ? 'text-white/80' : 'text-muted-foreground'}`}>
                  {branch.name} &middot; Стол #{table.number}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Search - below the banner */}
        <div className="bg-background/95 backdrop-blur-md border-b pt-10 pb-3 px-4">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Поиск блюд..."
              className="pl-10 rounded-full bg-muted/50 border-0 h-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 rounded-full bg-muted-foreground/20 flex items-center justify-center"
              >
                <X className="h-3 w-3 text-muted-foreground" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ── Category Pills (sticky) ───────────────────────── */}
      {!search && categories.length > 1 && (
        <div className="sticky top-[7.25rem] z-40 bg-background/95 backdrop-blur-md border-b">
          <div
            ref={categoryRef}
            className="flex gap-2 px-4 py-2.5 overflow-x-auto scrollbar-hide scroll-smooth"
          >
            {categories.map((cat) => {
              const isActive = cat.id === activeCategory;
              return (
                <button
                  key={cat.id}
                  data-active={isActive}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                    isActive
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'bg-muted/60 text-foreground hover:bg-muted'
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Content ────────────────────────────────────────── */}
      <main className="px-4 pb-28 pt-4">
        {search ? (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground mb-2">
              Найдено: {filteredItems.length}
            </p>
            {filteredItems.map((item) => (
              <MenuItemSearchRow key={item.id} item={item} onTap={setSelectedItem} />
            ))}
            {filteredItems.length === 0 && (
              <div className="text-center py-12">
                <p className="text-4xl mb-3">🔍</p>
                <p className="text-muted-foreground text-sm">Ничего не найдено</p>
              </div>
            )}
          </div>
        ) : (
          <>
            {/* 2-column grid */}
            <div className="grid grid-cols-2 gap-3">
              {activeItems.map((item) => (
                <MenuItemGridCard key={item.id} item={item} onTap={setSelectedItem} />
              ))}
            </div>

            {activeItems.length === 0 && (
              <div className="text-center py-12">
                <p className="text-4xl mb-3">🍽️</p>
                <p className="text-muted-foreground text-sm">В этой категории пока нет блюд</p>
              </div>
            )}
          </>
        )}

        {/* ── Reviews ──────────────────────────────────────── */}
        {reviews.length > 0 && (
          <div className="mt-10">
            <h2 className="font-bold text-lg mb-3">Отзывы</h2>
            <div className="space-y-2.5">
              {reviews.map((r, i) => (
                <div key={i} className="flex gap-3 p-3.5 rounded-2xl bg-card border shadow-sm">
                  <div className="h-9 w-9 rounded-full bg-primary/10 flex-shrink-0 flex items-center justify-center">
                    <span className="text-sm font-semibold text-primary">
                      {(r.customer_name || 'Г')[0].toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium">{r.customer_name || 'Гость'}</span>
                      <StarsDisplay rating={r.rating} className="h-3 w-3" />
                    </div>
                    {r.comment && (
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-3">{r.comment}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Google Maps redirect */}
        {reviewSent && sentiment === 'positive' && restaurant.google_place_id && (
          <div className="mt-6 p-4 rounded-2xl border border-green-200 bg-green-50 text-center">
            <p className="font-medium text-green-800 mb-3 text-sm">
              Спасибо за ваш отзыв! Поделитесь им и на Google Maps?
            </p>
            <Button variant="outline" size="sm" asChild>
              <a
                href={`https://search.google.com/local/writereview?placeid=${restaurant.google_place_id}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink className="h-4 w-4 mr-2" /> Google Maps
              </a>
            </Button>
          </div>
        )}

        {/* Info */}
        {(restaurant.address || restaurant.phone) && (
          <div className="mt-10">
            <h2 className="font-bold text-lg mb-3">Информация</h2>
            <div className="rounded-2xl bg-card border shadow-sm p-4 space-y-2.5 text-sm">
              {restaurant.address && (
                <div className="flex items-center gap-2.5 text-muted-foreground">
                  <MapPin className="h-4 w-4 flex-shrink-0" />
                  <span>{restaurant.address}</span>
                </div>
              )}
              {restaurant.phone && (
                <div className="flex items-center gap-2.5 text-muted-foreground">
                  <Phone className="h-4 w-4 flex-shrink-0" />
                  <a href={`tel:${restaurant.phone}`} className="underline underline-offset-2">
                    {restaurant.phone}
                  </a>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* ── Bottom Action Bar ──────────────────────────────── */}
      <div className="fixed bottom-0 left-0 right-0 z-50">
        <div className="bg-background/95 backdrop-blur-md border-t shadow-[0_-4px_20px_rgba(0,0,0,0.06)] px-4 py-3 flex gap-3">
          <Button
            className="flex-1 h-11 rounded-xl font-semibold"
            variant={waiterCalled ? 'secondary' : 'default'}
            disabled={waiterPending || waiterCalled}
            onClick={handleCallWaiter}
          >
            {waiterPending ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : waiterCalled ? (
              <Check className="h-4 w-4 mr-2" />
            ) : (
              <Bell className="h-4 w-4 mr-2" />
            )}
            {waiterCalled ? 'Вызван' : 'Официант'}
          </Button>

          <Button
            variant="outline"
            className="flex-1 h-11 rounded-xl font-semibold"
            disabled={reviewSent}
            onClick={() => setReviewOpen(true)}
          >
            <MessageSquare className="h-4 w-4 mr-2" />
            {reviewSent ? 'Отправлен' : 'Отзыв'}
          </Button>
        </div>
      </div>

      {/* ── Item Detail Sheet ──────────────────────────────── */}
      <MenuItemDetailSheet
        item={selectedItem}
        open={!!selectedItem}
        onClose={() => setSelectedItem(null)}
      />

      {/* ── Review Dialog ──────────────────────────────────── */}
      <Dialog open={reviewOpen} onOpenChange={setReviewOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle>Оставить отзыв</DialogTitle>
          </DialogHeader>
          <form action={handleReview} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Общая оценка</label>
              <StarRating value={rating} onChange={setRating} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Еда</label>
                <StarRating value={foodRating} onChange={setFoodRating} size="sm" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Сервис</label>
                <StarRating value={serviceRating} onChange={setServiceRating} size="sm" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Комментарий</label>
              <Textarea name="comment" rows={3} placeholder="Расскажите о вашем опыте..." className="rounded-xl" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input name="customer_name" placeholder="Ваше имя" className="rounded-xl" />
              <Input name="phone" type="tel" placeholder="Телефон" className="rounded-xl" />
            </div>
            <Button type="submit" className="w-full h-11 rounded-xl font-semibold" disabled={pending}>
              {pending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Отправить
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
