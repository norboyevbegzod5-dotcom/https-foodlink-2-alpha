import { createAdminClient } from '@/lib/supabase/admin';
import { NextResponse, type NextRequest } from 'next/server';

export async function GET(request: NextRequest, { params }: { params: Promise<{ tableCode: string }> }) {
  const { tableCode } = await params;
  const supabase = createAdminClient();

  const { data: table } = await supabase
    .from('restaurant_tables')
    .select('*, halls(name), branches(name, slug, restaurants(name, slug, logo_url, phone, address))')
    .eq('code', tableCode)
    .eq('is_active', true)
    .single();

  if (!table) {
    return NextResponse.json({ error: 'Table not found' }, { status: 404 });
  }

  const { data: categories } = await supabase
    .from('menu_categories')
    .select('*, menu_items(*)')
    .eq('restaurant_id', table.restaurant_id)
    .eq('is_active', true)
    .order('sort_order');

  return NextResponse.json({
    table,
    categories: (categories || []).map((cat) => ({
      ...cat,
      menu_items: (cat.menu_items || [])
        .filter((item: { is_available: boolean }) => item.is_available)
        .sort((a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order),
    })),
  });
}
