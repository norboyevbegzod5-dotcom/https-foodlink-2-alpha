'use server';

import { createClient } from '@/lib/supabase/server';
import { requireAuth } from '@/lib/auth/helpers';
import { restaurantSchema } from '@/lib/validations';
import { revalidatePath } from 'next/cache';

export async function createRestaurant(formData: FormData) {
  const user = await requireAuth();
  const raw = Object.fromEntries(formData);
  const parsed = restaurantSchema.safeParse(raw);

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const supabase = await createClient();

  // Update profile role to restaurant_admin
  await supabase
    .from('profiles')
    .update({ role: 'restaurant_admin' })
    .eq('id', user.id);

  const { data, error } = await supabase
    .from('restaurants')
    .insert({ ...parsed.data, owner_id: user.id })
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  // Create default subscription
  await supabase.from('subscriptions').insert({
    restaurant_id: data.id,
    plan: 'basic',
    status: 'trial',
    max_branches: 1,
    max_tables: 10,
    max_staff: 5,
    expires_at: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
  });

  revalidatePath('/dashboard');
  return { data };
}

export async function updateRestaurant(id: string, formData: FormData) {
  await requireAuth();
  const raw = Object.fromEntries(formData);
  const parsed = restaurantSchema.safeParse(raw);

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from('restaurants')
    .update(parsed.data)
    .eq('id', id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/dashboard');
  return { success: true };
}

export async function deleteRestaurant(id: string) {
  await requireAuth();
  const supabase = await createClient();
  const { error } = await supabase
    .from('restaurants')
    .update({ is_active: false })
    .eq('id', id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/dashboard');
  return { success: true };
}

export async function getRestaurant(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('restaurants')
    .select('*')
    .eq('id', id)
    .single();

  if (error) return null;
  return data;
}
