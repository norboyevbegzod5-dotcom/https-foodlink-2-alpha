'use server';

import { createAdminClient } from '@/lib/supabase/admin';
import { sendTelegramMessage, formatWaiterCallNotification } from '@/lib/services/telegram';
import { revalidatePath } from 'next/cache';

export async function createWaiterCall(
  restaurantId: string,
  branchId: string,
  tableId: string,
  hallId: string | null
) {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from('waiter_calls')
    .insert({
      restaurant_id: restaurantId,
      branch_id: branchId,
      table_id: tableId,
      hall_id: hallId,
    })
    .select()
    .single();

  if (error) return { error: error.message };

  // Telegram notification
  const { data: settings } = await supabase
    .from('telegram_settings')
    .select('*')
    .eq('branch_id', branchId)
    .eq('is_active', true)
    .single();

  if (settings?.notify_waiter_calls) {
    const { data: restaurant } = await supabase
      .from('restaurants').select('name').eq('id', restaurantId).single();
    const { data: branch } = await supabase
      .from('branches').select('name').eq('id', branchId).single();
    const { data: table } = await supabase
      .from('restaurant_tables').select('number').eq('id', tableId).single();
    const { data: hall } = hallId
      ? await supabase.from('halls').select('name').eq('id', hallId).single()
      : { data: { name: '—' } };

    if (restaurant && branch && table) {
      await sendTelegramMessage({
        chatId: settings.chat_id,
        botToken: settings.bot_token || undefined,
        text: formatWaiterCallNotification({
          restaurantName: restaurant.name,
          branchName: branch.name,
          hallName: hall?.name || '—',
          tableNumber: table.number,
        }),
      });
    }
  }

  return { data };
}

export async function updateWaiterCallStatus(
  id: string,
  status: 'accepted' | 'completed' | 'cancelled',
  staffId?: string
) {
  const supabase = await (await import('@/lib/supabase/server')).createClient();
  const update: Record<string, unknown> = { status };

  if (status === 'completed') update.completed_at = new Date().toISOString();
  if (staffId) update.assigned_staff_id = staffId;

  const { error } = await supabase.from('waiter_calls').update(update).eq('id', id);

  if (error) return { error: error.message };

  revalidatePath('/dashboard/waiter-calls');
  return { success: true };
}

export async function getWaiterCalls(restaurantId: string, branchId?: string) {
  const supabase = await (await import('@/lib/supabase/server')).createClient();
  let query = supabase
    .from('waiter_calls')
    .select('*, restaurant_tables(number), halls(name), staff(full_name)')
    .eq('restaurant_id', restaurantId)
    .order('created_at', { ascending: false });

  if (branchId) query = query.eq('branch_id', branchId);

  const { data } = await query;
  return data || [];
}
