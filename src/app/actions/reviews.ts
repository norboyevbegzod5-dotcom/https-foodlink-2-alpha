'use server';

import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { reviewSchema } from '@/lib/validations';
import { getSentiment } from '@/lib/utils';
import { sendTelegramMessage, formatReviewNotification } from '@/lib/services/telegram';
import { revalidatePath } from 'next/cache';

export async function createReview(
  restaurantId: string,
  branchId: string,
  tableId: string,
  hallId: string | null,
  formData: FormData
) {
  const raw = Object.fromEntries(formData);
  const parsed = reviewSchema.safeParse(raw);

  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const sentiment = getSentiment(parsed.data.rating);
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from('reviews')
    .insert({
      ...parsed.data,
      restaurant_id: restaurantId,
      branch_id: branchId,
      table_id: tableId,
      hall_id: hallId,
      sentiment,
    })
    .select()
    .single();

  if (error) return { error: error.message };

  // Send Telegram notification
  try {
    const { data: settings } = await supabase
      .from('telegram_settings')
      .select('*')
      .eq('branch_id', branchId)
      .eq('is_active', true)
      .single();

    const shouldNotify =
      settings && (
        settings.notify_reviews ||
        (sentiment === 'negative' && settings.notify_negative_reviews)
      );

    if (shouldNotify) {
      const { data: restaurant } = await supabase
        .from('restaurants')
        .select('name')
        .eq('id', restaurantId)
        .single();
      const { data: branch } = await supabase
        .from('branches')
        .select('name')
        .eq('id', branchId)
        .single();
      const { data: table } = await supabase
        .from('restaurant_tables')
        .select('number')
        .eq('id', tableId)
        .single();

      if (restaurant && branch && table) {
        await sendTelegramMessage({
          chatId: settings.chat_id,
          botToken: settings.bot_token || undefined,
          text: formatReviewNotification({
            restaurantName: restaurant.name,
            branchName: branch.name,
            tableName: `№${table.number}`,
            rating: parsed.data.rating,
            comment: parsed.data.comment || undefined,
            customerName: parsed.data.customer_name || undefined,
          }),
        });
      }
    }
  } catch (e) {
    console.error('Telegram notification failed:', e);
  }

  return { data, sentiment };
}

export async function getReviews(restaurantId: string, branchId?: string) {
  const supabase = await (await import('@/lib/supabase/server')).createClient();
  let query = supabase
    .from('reviews')
    .select('*')
    .eq('restaurant_id', restaurantId)
    .order('created_at', { ascending: false });

  if (branchId) {
    query = query.eq('branch_id', branchId);
  }

  const { data } = await query;
  return data || [];
}

export async function updateReviewStatus(id: string, status: 'approved' | 'rejected' | 'flagged') {
  const supabase = await (await import('@/lib/supabase/server')).createClient();
  const { error } = await supabase.from('reviews').update({ status }).eq('id', id);

  if (error) return { error: error.message };

  revalidatePath('/dashboard/reviews');
  return { success: true };
}
