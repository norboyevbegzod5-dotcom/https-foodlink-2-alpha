'use server';

import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { requireAuth } from '@/lib/auth/helpers';
import { staffSchema } from '@/lib/validations';
import { sendTelegramMessage, sendTelegramPhoto, formatStaffNotification } from '@/lib/services/telegram';
import { formatTime } from '@/lib/utils';
import { revalidatePath } from 'next/cache';
import type { CheckInMethod } from '@/types/enums';

// ─── Staff CRUD ──────────────────────────────────────────────

export async function createStaff(restaurantId: string, formData: FormData) {
  await requireAuth();
  const raw = Object.fromEntries(formData);
  const parsed = staffSchema.safeParse(raw);

  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('staff')
    .insert({ ...parsed.data, restaurant_id: restaurantId })
    .select()
    .single();

  if (error) return { error: error.message };

  revalidatePath('/dashboard/staff');
  return { data };
}

export async function updateStaff(id: string, formData: FormData) {
  await requireAuth();
  const raw = Object.fromEntries(formData);
  const parsed = staffSchema.safeParse(raw);

  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { error } = await supabase.from('staff').update(parsed.data).eq('id', id);

  if (error) return { error: error.message };

  revalidatePath('/dashboard/staff');
  return { success: true };
}

export async function deleteStaff(id: string) {
  await requireAuth();
  const supabase = await createClient();
  const { error } = await supabase.from('staff').update({ is_active: false }).eq('id', id);

  if (error) return { error: error.message };

  revalidatePath('/dashboard/staff');
  return { success: true };
}

export async function getStaff(restaurantId: string, branchId?: string) {
  const supabase = await createClient();
  let query = supabase
    .from('staff')
    .select('*')
    .eq('restaurant_id', restaurantId)
    .eq('is_active', true)
    .order('full_name');

  if (branchId) query = query.eq('branch_id', branchId);

  const { data } = await query;
  return data || [];
}

// ─── Check active attendance ─────────────────────────────────

export async function checkActiveAttendance(identifier: string, branchCode: string) {
  const supabase = createAdminClient();

  const { data: branch } = await supabase
    .from('branches')
    .select('id')
    .eq('staff_qr_code', branchCode)
    .eq('is_active', true)
    .single();

  if (!branch) return { error: 'Филиал не найден' };

  const { data: staffMember } = await supabase
    .from('staff')
    .select('id, full_name')
    .eq('branch_id', branch.id)
    .eq('is_active', true)
    .or(`pin_code.eq.${identifier},phone.eq.${identifier}`)
    .single();

  if (!staffMember) return { error: 'Сотрудник не найден' };

  const { data: active } = await supabase
    .from('staff_attendance')
    .select('id, check_in_at, selfie_url')
    .eq('staff_id', staffMember.id)
    .in('status', ['checked_in', 'late'])
    .is('check_out_at', null)
    .single();

  if (active) {
    return { active: true, attendance: active, staffName: staffMember.full_name };
  }

  return { active: false, staffName: staffMember.full_name };
}

// ─── Check-in / Check-out ────────────────────────────────────

export async function staffCheckIn(params: {
  identifier: string;
  branchCode: string;
  method: CheckInMethod;
  lat?: number;
  lng?: number;
  deviceInfo?: string;
  ipAddress?: string;
  selfieBase64?: string;
}) {
  const supabase = createAdminClient();

  const { data: branch } = await supabase
    .from('branches')
    .select('*, restaurants(name)')
    .eq('staff_qr_code', params.branchCode)
    .eq('is_active', true)
    .single();

  if (!branch) return { error: 'Филиал не найден' };

  const { data: staffMember } = await supabase
    .from('staff')
    .select('*')
    .eq('branch_id', branch.id)
    .eq('is_active', true)
    .or(`pin_code.eq.${params.identifier},phone.eq.${params.identifier}`)
    .single();

  if (!staffMember) return { error: 'Сотрудник не найден' };

  const { data: activeAttendance } = await supabase
    .from('staff_attendance')
    .select('*')
    .eq('staff_id', staffMember.id)
    .eq('status', 'checked_in')
    .is('check_out_at', null)
    .single();

  if (activeAttendance) {
    return { error: 'Вы уже на смене', activeAttendance };
  }

  // Upload selfie to Supabase Storage
  let selfieUrl: string | null = null;
  if (params.selfieBase64) {
    try {
      const base64Data = params.selfieBase64.replace(/^data:image\/\w+;base64,/, '');
      const buffer = Buffer.from(base64Data, 'base64');
      const fileName = `${staffMember.id}/${Date.now()}.jpg`;

      const { data: uploaded } = await supabase
        .storage
        .from('staff-selfies')
        .upload(fileName, buffer, {
          contentType: 'image/jpeg',
          upsert: false,
        });

      if (uploaded) {
        const { data: urlData } = supabase
          .storage
          .from('staff-selfies')
          .getPublicUrl(uploaded.path);
        selfieUrl = urlData.publicUrl;
      }
    } catch (e) {
      console.error('Selfie upload failed, storing as data URL:', e);
      selfieUrl = params.selfieBase64;
    }
  }

  const { data: attendance, error } = await supabase
    .from('staff_attendance')
    .insert({
      staff_id: staffMember.id,
      restaurant_id: branch.restaurant_id,
      branch_id: branch.id,
      check_in_method: params.method,
      check_in_lat: params.lat,
      check_in_lng: params.lng,
      device_info: params.deviceInfo,
      ip_address: params.ipAddress,
      selfie_url: selfieUrl,
    })
    .select()
    .single();

  if (error) return { error: error.message };

  // Check lateness against branch working hours
  let isLate = false;
  if (branch.work_start_time) {
    const today = new Date().toISOString().split('T')[0];
    const shiftStart = new Date(`${today}T${branch.work_start_time}`);
    const checkInTime = new Date(attendance.check_in_at);
    if (checkInTime > shiftStart) {
      isLate = true;
      await supabase
        .from('staff_attendance')
        .update({ status: 'late' })
        .eq('id', attendance.id);
    }
  }

  // Telegram notifications
  try {
    const { data: settings } = await supabase
      .from('telegram_settings')
      .select('*')
      .eq('branch_id', branch.id)
      .eq('is_active', true)
      .single();

    if (settings?.notify_staff_checkin) {
      const caption = formatStaffNotification('check_in', {
        staffName: staffMember.full_name,
        branchName: branch.name,
        time: formatTime(new Date()),
      });

      if (selfieUrl && !selfieUrl.startsWith('data:')) {
        await sendTelegramPhoto({
          chatId: settings.chat_id,
          botToken: settings.bot_token || undefined,
          photoUrl: selfieUrl,
          caption,
        });
      } else {
        await sendTelegramMessage({
          chatId: settings.chat_id,
          botToken: settings.bot_token || undefined,
          text: caption,
        });
      }
    }

    if (isLate && settings?.notify_staff_late) {
      await sendTelegramMessage({
        chatId: settings.chat_id,
        botToken: settings.bot_token || undefined,
        text: formatStaffNotification('late', {
          staffName: staffMember.full_name,
          branchName: branch.name,
          time: formatTime(new Date()),
        }),
      });
    }
  } catch (e) {
    console.error('Telegram notification failed:', e);
  }

  return { data: attendance, staff: staffMember };
}

export async function staffCheckOut(attendanceId: string, params?: {
  method?: CheckInMethod;
  lat?: number;
  lng?: number;
}) {
  const supabase = createAdminClient();

  const { data: attendance, error } = await supabase
    .from('staff_attendance')
    .update({
      check_out_at: new Date().toISOString(),
      check_out_method: params?.method || 'web_app',
      check_out_lat: params?.lat,
      check_out_lng: params?.lng,
      status: 'checked_out',
    })
    .eq('id', attendanceId)
    .select('*, staff(full_name), branches(name)')
    .single();

  if (error) return { error: error.message };

  try {
    const { data: settings } = await supabase
      .from('telegram_settings')
      .select('*')
      .eq('branch_id', attendance.branch_id)
      .eq('is_active', true)
      .single();

    if (settings?.notify_staff_checkin) {
      await sendTelegramMessage({
        chatId: settings.chat_id,
        botToken: settings.bot_token || undefined,
        text: formatStaffNotification('check_out', {
          staffName: (attendance.staff as { full_name: string })?.full_name || '',
          branchName: (attendance.branches as { name: string })?.name || '',
          time: formatTime(new Date()),
        }),
      });
    }
  } catch (e) {
    console.error('Telegram notification failed:', e);
  }

  return { data: attendance };
}

// ─── Breaks ──────────────────────────────────────────────────

export async function startBreak(attendanceId: string, staffId: string) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('staff_breaks')
    .insert({ attendance_id: attendanceId, staff_id: staffId })
    .select()
    .single();

  if (error) return { error: error.message };

  await supabase
    .from('staff_attendance')
    .update({ status: 'on_break' })
    .eq('id', attendanceId);

  return { data };
}

export async function endBreak(breakId: string, attendanceId: string) {
  const supabase = createAdminClient();
  const now = new Date();

  const { data: breakRecord } = await supabase
    .from('staff_breaks')
    .select('break_start')
    .eq('id', breakId)
    .single();

  if (!breakRecord) return { error: 'Перерыв не найден' };

  const durationMs = now.getTime() - new Date(breakRecord.break_start).getTime();
  const durationMinutes = Math.round(durationMs / 60000);

  const { error } = await supabase
    .from('staff_breaks')
    .update({
      break_end: now.toISOString(),
      duration_minutes: durationMinutes,
    })
    .eq('id', breakId);

  if (error) return { error: error.message };

  await supabase
    .from('staff_attendance')
    .update({ status: 'checked_in' })
    .eq('id', attendanceId);

  return { success: true, durationMinutes };
}

export async function getAttendance(restaurantId: string, branchId?: string, date?: string) {
  const supabase = await createClient();
  let query = supabase
    .from('staff_attendance')
    .select('*, staff(full_name, role, phone)')
    .eq('restaurant_id', restaurantId)
    .order('check_in_at', { ascending: false });

  if (branchId) query = query.eq('branch_id', branchId);

  if (date) {
    query = query
      .gte('check_in_at', `${date}T00:00:00`)
      .lt('check_in_at', `${date}T23:59:59`);
  }

  const { data } = await query;
  return data || [];
}
