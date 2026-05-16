'use server';

import { createClient } from '@/lib/supabase/server';
import { requireAuth } from '@/lib/auth/helpers';
import { telegramSettingsSchema } from '@/lib/validations';
import { revalidatePath } from 'next/cache';

export async function saveTelegramSettings(
  restaurantId: string,
  branchId: string,
  formData: FormData
) {
  await requireAuth();
  const raw = Object.fromEntries(formData);
  const parsed = telegramSettingsSchema.safeParse({
    ...raw,
    notify_reviews: raw.notify_reviews === 'true',
    notify_negative_reviews: raw.notify_negative_reviews === 'true',
    notify_waiter_calls: raw.notify_waiter_calls === 'true',
    notify_staff_checkin: raw.notify_staff_checkin === 'true',
    notify_staff_late: raw.notify_staff_late === 'true',
  });

  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();

  // Upsert
  const { error } = await supabase
    .from('telegram_settings')
    .upsert(
      { ...parsed.data, restaurant_id: restaurantId, branch_id: branchId },
      { onConflict: 'restaurant_id,branch_id' }
    );

  if (error) return { error: error.message };

  revalidatePath('/dashboard/settings');
  return { success: true };
}

export async function getTelegramSettings(restaurantId: string, branchId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from('telegram_settings')
    .select('*')
    .eq('restaurant_id', restaurantId)
    .eq('branch_id', branchId)
    .single();

  return data;
}
