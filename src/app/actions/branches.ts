'use server';

import { createClient } from '@/lib/supabase/server';
import { requireAuth } from '@/lib/auth/helpers';
import { branchSchema } from '@/lib/validations';
import { generateBranchCode } from '@/lib/utils';
import { revalidatePath } from 'next/cache';

export async function createBranch(restaurantId: string, formData: FormData) {
  await requireAuth();
  const raw = Object.fromEntries(formData);
  const parsed = branchSchema.safeParse(raw);

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const supabase = await createClient();

  const { data, error } = await supabase
    .from('branches')
    .insert({
      ...parsed.data,
      restaurant_id: restaurantId,
      staff_qr_code: generateBranchCode(),
    })
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/dashboard/branches');
  return { data };
}

export async function updateBranch(id: string, formData: FormData) {
  await requireAuth();
  const raw = Object.fromEntries(formData);
  const parsed = branchSchema.safeParse(raw);

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from('branches')
    .update(parsed.data)
    .eq('id', id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/dashboard/branches');
  return { success: true };
}

export async function deleteBranch(id: string) {
  await requireAuth();
  const supabase = await createClient();
  const { error } = await supabase
    .from('branches')
    .update({ is_active: false })
    .eq('id', id);

  if (error) return { error: error.message };

  revalidatePath('/dashboard/branches');
  return { success: true };
}

export async function getBranches(restaurantId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from('branches')
    .select('*')
    .eq('restaurant_id', restaurantId)
    .eq('is_active', true)
    .order('created_at', { ascending: false });

  return data || [];
}
