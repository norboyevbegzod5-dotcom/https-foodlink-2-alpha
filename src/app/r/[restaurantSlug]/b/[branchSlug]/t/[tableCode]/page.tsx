import { createAdminClient } from '@/lib/supabase/admin';
import { notFound } from 'next/navigation';
import { PublicMenuClient } from './client';

interface Props {
  params: Promise<{
    restaurantSlug: string;
    branchSlug: string;
    tableCode: string;
  }>;
}

export default async function PublicMenuPage({ params }: Props) {
  const { restaurantSlug, branchSlug, tableCode } = await params;
  const supabase = createAdminClient();

  // Load restaurant
  const { data: restaurant } = await supabase
    .from('restaurants')
    .select('*')
    .eq('slug', restaurantSlug)
    .eq('is_active', true)
    .single();

  if (!restaurant) notFound();

  // Load branch
  const { data: branch } = await supabase
    .from('branches')
    .select('*')
    .eq('restaurant_id', restaurant.id)
    .eq('slug', branchSlug)
    .eq('is_active', true)
    .single();

  if (!branch) notFound();

  // Load table
  const { data: table } = await supabase
    .from('restaurant_tables')
    .select('*, halls(id, name)')
    .eq('code', tableCode)
    .eq('branch_id', branch.id)
    .eq('is_active', true)
    .single();

  if (!table) notFound();

  // Increment QR scan count
  await supabase
    .from('qr_codes')
    .update({
      scan_count: (await supabase.from('qr_codes').select('scan_count').eq('table_id', table.id).single()).data?.scan_count + 1 || 1,
      last_scanned_at: new Date().toISOString(),
    })
    .eq('table_id', table.id);

  // Load menu categories with items
  const { data: categories } = await supabase
    .from('menu_categories')
    .select('*, menu_items(*)')
    .eq('restaurant_id', restaurant.id)
    .eq('is_active', true)
    .order('sort_order');

  const filteredCategories = (categories || []).map((cat) => ({
    ...cat,
    menu_items: (cat.menu_items || [])
      .filter((item: { is_available: boolean }) => item.is_available)
      .sort((a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order),
  })).filter((cat) => cat.menu_items.length > 0);

  // Load recent reviews
  const { data: reviews } = await supabase
    .from('reviews')
    .select('rating, comment, customer_name, created_at')
    .eq('branch_id', branch.id)
    .eq('status', 'approved')
    .order('created_at', { ascending: false })
    .limit(5);

  return (
    <PublicMenuClient
      restaurant={restaurant}
      branch={branch}
      table={table}
      hallId={(table.halls as { id: string } | null)?.id || null}
      hallName={(table.halls as { name: string } | null)?.name || ''}
      categories={filteredCategories}
      reviews={reviews || []}
    />
  );
}
