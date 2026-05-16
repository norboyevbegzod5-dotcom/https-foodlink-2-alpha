'use server';

import { createClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/auth/helpers';
import { revalidatePath } from 'next/cache';

export async function updateSubscription(id: string, data: {
  plan: string;
  status: string;
  max_branches: number;
  max_tables: number;
  max_staff: number;
  expires_at: string | null;
}) {
  await requireRole(['super_admin']);
  const supabase = await createClient();

  const { error } = await supabase
    .from('subscriptions')
    .update({
      plan: data.plan,
      status: data.status,
      max_branches: data.max_branches,
      max_tables: data.max_tables,
      max_staff: data.max_staff,
      expires_at: data.expires_at || null,
    })
    .eq('id', id);

  if (error) return { error: error.message };

  revalidatePath('/admin/subscriptions');
  return { success: true };
}

export async function createSubscription(restaurantId: string, data: {
  plan: string;
  status: string;
  max_branches: number;
  max_tables: number;
  max_staff: number;
  expires_at: string | null;
}) {
  await requireRole(['super_admin']);
  const supabase = await createClient();

  const { error } = await supabase
    .from('subscriptions')
    .insert({
      restaurant_id: restaurantId,
      plan: data.plan,
      status: data.status,
      started_at: new Date().toISOString(),
      max_branches: data.max_branches,
      max_tables: data.max_tables,
      max_staff: data.max_staff,
      expires_at: data.expires_at || null,
    });

  if (error) return { error: error.message };

  revalidatePath('/admin/subscriptions');
  return { success: true };
}
