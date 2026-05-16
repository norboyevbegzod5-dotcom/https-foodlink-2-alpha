'use server';

import { createClient } from '@/lib/supabase/server';
import { requireAuth } from '@/lib/auth/helpers';
import { tableSchema } from '@/lib/validations';
import { generateTableCode } from '@/lib/utils';
import { revalidatePath } from 'next/cache';

export async function createTable(
  restaurantId: string,
  branchId: string,
  hallId: string,
  formData: FormData
) {
  await requireAuth();
  const raw = Object.fromEntries(formData);
  const parsed = tableSchema.safeParse(raw);

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const supabase = await createClient();
  const code = generateTableCode();

  const { data, error } = await supabase
    .from('restaurant_tables')
    .insert({
      ...parsed.data,
      restaurant_id: restaurantId,
      branch_id: branchId,
      hall_id: hallId,
      code,
    })
    .select()
    .single();

  if (error) return { error: error.message };

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const { data: restaurant } = await supabase
    .from('restaurants')
    .select('slug')
    .eq('id', restaurantId)
    .single();
  const { data: branch } = await supabase
    .from('branches')
    .select('slug')
    .eq('id', branchId)
    .single();

  if (restaurant && branch) {
    const qrData = `${appUrl}/r/${restaurant.slug}/b/${branch.slug}/t/${code}`;
    await supabase.from('qr_codes').insert({
      table_id: data.id,
      branch_id: branchId,
      restaurant_id: restaurantId,
      qr_data: qrData,
    });
  }

  revalidatePath('/dashboard/tables');
  return { data };
}

export async function createTablesBulk(
  restaurantId: string,
  branchId: string,
  hallId: string,
  startNumber: number,
  count: number,
  capacity?: number
) {
  await requireAuth();

  if (count < 1 || count > 100) return { error: 'Количество от 1 до 100' };
  if (startNumber < 1) return { error: 'Начальный номер от 1' };

  const supabase = await createClient();

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const { data: restaurant } = await supabase
    .from('restaurants')
    .select('slug')
    .eq('id', restaurantId)
    .single();
  const { data: branch } = await supabase
    .from('branches')
    .select('slug')
    .eq('id', branchId)
    .single();

  const rows = [];
  for (let i = 0; i < count; i++) {
    rows.push({
      number: startNumber + i,
      capacity: capacity || null,
      restaurant_id: restaurantId,
      branch_id: branchId,
      hall_id: hallId,
      code: generateTableCode(),
    });
  }

  const { data, error } = await supabase
    .from('restaurant_tables')
    .insert(rows)
    .select();

  if (error) return { error: error.message };

  if (restaurant && branch && data) {
    const qrRows = data.map((t) => ({
      table_id: t.id,
      branch_id: branchId,
      restaurant_id: restaurantId,
      qr_data: `${appUrl}/r/${restaurant.slug}/b/${branch.slug}/t/${t.code}`,
    }));
    await supabase.from('qr_codes').insert(qrRows);
  }

  revalidatePath('/dashboard/tables');
  return { data, count: data?.length || 0 };
}

export async function updateTable(id: string, formData: FormData) {
  await requireAuth();
  const raw = Object.fromEntries(formData);
  const parsed = tableSchema.safeParse(raw);

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from('restaurant_tables')
    .update(parsed.data)
    .eq('id', id);

  if (error) return { error: error.message };

  revalidatePath('/dashboard/tables');
  return { success: true };
}

export async function deleteTable(id: string) {
  await requireAuth();
  const supabase = await createClient();
  const { error } = await supabase
    .from('restaurant_tables')
    .update({ is_active: false })
    .eq('id', id);

  if (error) return { error: error.message };

  revalidatePath('/dashboard/tables');
  return { success: true };
}

export async function getTables(hallId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from('restaurant_tables')
    .select('*, qr_codes(*)')
    .eq('hall_id', hallId)
    .eq('is_active', true)
    .order('number');

  return data || [];
}
