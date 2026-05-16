'use server';

import { createClient } from '@/lib/supabase/server';
import { requireAuth } from '@/lib/auth/helpers';
import { menuCategorySchema, menuItemSchema } from '@/lib/validations';
import { revalidatePath } from 'next/cache';

// ─── Categories ──────────────────────────────────────────────

export async function createMenuCategory(restaurantId: string, branchId: string, formData: FormData) {
  await requireAuth();
  const raw = Object.fromEntries(formData);
  const parsed = menuCategorySchema.safeParse(raw);

  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('menu_categories')
    .insert({ ...parsed.data, restaurant_id: restaurantId, branch_id: branchId })
    .select()
    .single();

  if (error) return { error: error.message };

  revalidatePath('/dashboard/menu');
  return { data };
}

export async function updateMenuCategory(id: string, formData: FormData) {
  await requireAuth();
  const raw = Object.fromEntries(formData);
  const parsed = menuCategorySchema.safeParse(raw);

  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { error } = await supabase.from('menu_categories').update(parsed.data).eq('id', id);

  if (error) return { error: error.message };

  revalidatePath('/dashboard/menu');
  return { success: true };
}

export async function deleteMenuCategory(id: string) {
  await requireAuth();
  const supabase = await createClient();
  const { error } = await supabase.from('menu_categories').delete().eq('id', id);

  if (error) return { error: error.message };

  revalidatePath('/dashboard/menu');
  return { success: true };
}

export async function getMenuCategories(restaurantId: string, branchId?: string) {
  const supabase = await createClient();
  let query = supabase
    .from('menu_categories')
    .select('*, menu_items(*)')
    .eq('restaurant_id', restaurantId)
    .eq('is_active', true)
    .order('sort_order');

  if (branchId) {
    query = query.eq('branch_id', branchId);
  }

  const { data } = await query;
  return data || [];
}

// ─── Menu Items ──────────────────────────────────────────────

export async function createMenuItem(restaurantId: string, branchId: string, formData: FormData) {
  await requireAuth();
  const raw = Object.fromEntries(formData);
  const parsed = menuItemSchema.safeParse({
    ...raw,
    is_spicy: raw.is_spicy === 'true',
    is_available: raw.is_available !== 'false',
  });

  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('menu_items')
    .insert({ ...parsed.data, restaurant_id: restaurantId, branch_id: branchId })
    .select()
    .single();

  if (error) return { error: error.message };

  revalidatePath('/dashboard/menu');
  return { data };
}

export async function updateMenuItem(id: string, formData: FormData) {
  await requireAuth();
  const raw = Object.fromEntries(formData);
  const parsed = menuItemSchema.safeParse({
    ...raw,
    is_spicy: raw.is_spicy === 'true',
    is_available: raw.is_available !== 'false',
  });

  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { error } = await supabase.from('menu_items').update(parsed.data).eq('id', id);

  if (error) return { error: error.message };

  revalidatePath('/dashboard/menu');
  return { success: true };
}

export async function deleteMenuItem(id: string) {
  await requireAuth();
  const supabase = await createClient();
  const { error } = await supabase.from('menu_items').delete().eq('id', id);

  if (error) return { error: error.message };

  revalidatePath('/dashboard/menu');
  return { success: true };
}

export async function toggleMenuItemAvailability(id: string, isAvailable: boolean) {
  await requireAuth();
  const supabase = await createClient();
  const { error } = await supabase
    .from('menu_items')
    .update({ is_available: isAvailable })
    .eq('id', id);

  if (error) return { error: error.message };

  revalidatePath('/dashboard/menu');
  return { success: true };
}
