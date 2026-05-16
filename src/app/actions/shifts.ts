'use server';

import { createClient } from '@/lib/supabase/server';
import { requireAuth } from '@/lib/auth/helpers';
import { shiftSchema } from '@/lib/validations';
import { revalidatePath } from 'next/cache';

export async function createShift(restaurantId: string, branchId: string, formData: FormData) {
  await requireAuth();
  const raw = Object.fromEntries(formData);
  const parsed = shiftSchema.safeParse(raw);

  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('shifts')
    .insert({
      ...parsed.data,
      restaurant_id: restaurantId,
      branch_id: branchId,
    })
    .select()
    .single();

  if (error) return { error: error.message };

  revalidatePath('/dashboard/shifts');
  return { data };
}

export async function updateShift(id: string, formData: FormData) {
  await requireAuth();
  const raw = Object.fromEntries(formData);
  const parsed = shiftSchema.safeParse(raw);

  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { error } = await supabase.from('shifts').update(parsed.data).eq('id', id);

  if (error) return { error: error.message };

  revalidatePath('/dashboard/shifts');
  return { success: true };
}

export async function deleteShift(id: string) {
  await requireAuth();
  const supabase = await createClient();
  const { error } = await supabase.from('shifts').delete().eq('id', id);

  if (error) return { error: error.message };

  revalidatePath('/dashboard/shifts');
  return { success: true };
}

export async function getShifts(restaurantId: string, branchId?: string, date?: string) {
  const supabase = await createClient();
  let query = supabase
    .from('shifts')
    .select('*, staff(full_name, role)')
    .eq('restaurant_id', restaurantId)
    .order('shift_date', { ascending: false });

  if (branchId) query = query.eq('branch_id', branchId);
  if (date) query = query.eq('shift_date', date);

  const { data } = await query;
  return data || [];
}
