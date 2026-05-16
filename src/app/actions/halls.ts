'use server';

import { createClient } from '@/lib/supabase/server';
import { requireAuth } from '@/lib/auth/helpers';
import { hallSchema } from '@/lib/validations';
import { revalidatePath } from 'next/cache';

export async function createHall(restaurantId: string, branchId: string, formData: FormData) {
  await requireAuth();
  const raw = Object.fromEntries(formData);
  const parsed = hallSchema.safeParse(raw);

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('halls')
    .insert({
      ...parsed.data,
      restaurant_id: restaurantId,
      branch_id: branchId,
    })
    .select()
    .single();

  if (error) return { error: error.message };

  revalidatePath('/dashboard/halls');
  return { data };
}

export async function updateHall(id: string, formData: FormData) {
  await requireAuth();
  const raw = Object.fromEntries(formData);
  const parsed = hallSchema.safeParse(raw);

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const supabase = await createClient();
  const { error } = await supabase.from('halls').update(parsed.data).eq('id', id);

  if (error) return { error: error.message };

  revalidatePath('/dashboard/halls');
  return { success: true };
}

export async function deleteHall(id: string) {
  await requireAuth();
  const supabase = await createClient();
  const { error } = await supabase.from('halls').update({ is_active: false }).eq('id', id);

  if (error) return { error: error.message };

  revalidatePath('/dashboard/halls');
  return { success: true };
}

export async function getHalls(branchId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from('halls')
    .select('*')
    .eq('branch_id', branchId)
    .eq('is_active', true)
    .order('sort_order');

  return data || [];
}
