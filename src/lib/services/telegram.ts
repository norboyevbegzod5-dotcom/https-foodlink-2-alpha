interface SendMessageParams {
  chatId: string;
  text: string;
  botToken?: string;
}

export async function sendTelegramMessage({ chatId, text, botToken }: SendMessageParams) {
  const token = botToken || process.env.TELEGRAM_BOT_TOKEN;
  if (!token) {
    console.error('Telegram bot token not configured');
    return { ok: false, error: 'Bot token missing' };
  }

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'HTML',
      }),
    });

    const data = await res.json();
    return { ok: data.ok, error: data.ok ? null : data.description };
  } catch (error) {
    console.error('Telegram send error:', error);
    return { ok: false, error: 'Failed to send message' };
  }
}

interface SendPhotoParams {
  chatId: string;
  photoUrl: string;
  caption: string;
  botToken?: string;
}

export async function sendTelegramPhoto({ chatId, photoUrl, caption, botToken }: SendPhotoParams) {
  const token = botToken || process.env.TELEGRAM_BOT_TOKEN;
  if (!token) {
    console.error('Telegram bot token not configured');
    return { ok: false, error: 'Bot token missing' };
  }

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendPhoto`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        photo: photoUrl,
        caption,
        parse_mode: 'HTML',
      }),
    });

    const data = await res.json();
    if (!data.ok) {
      return sendTelegramMessage({ chatId, text: caption, botToken });
    }
    return { ok: data.ok, error: null };
  } catch (error) {
    console.error('Telegram sendPhoto error, falling back to text:', error);
    return sendTelegramMessage({ chatId, text: caption, botToken });
  }
}

export function formatReviewNotification(params: {
  restaurantName: string;
  branchName: string;
  tableName: string;
  rating: number;
  comment?: string;
  customerName?: string;
}) {
  const emoji = params.rating <= 3 ? '🔴' : '🟢';
  const stars = '⭐'.repeat(params.rating);
  return [
    `${emoji} <b>Новый отзыв</b>`,
    `🏪 ${params.restaurantName} — ${params.branchName}`,
    `🪑 Стол: ${params.tableName}`,
    `${stars} (${params.rating}/5)`,
    params.customerName ? `👤 ${params.customerName}` : '',
    params.comment ? `💬 ${params.comment}` : '',
  ].filter(Boolean).join('\n');
}

export function formatWaiterCallNotification(params: {
  restaurantName: string;
  branchName: string;
  hallName: string;
  tableNumber: number;
}) {
  return [
    '🔔 <b>Вызов официанта!</b>',
    `🏪 ${params.restaurantName} — ${params.branchName}`,
    `🏠 Зал: ${params.hallName}`,
    `🪑 Стол №${params.tableNumber}`,
  ].join('\n');
}

export function formatStaffNotification(type: 'check_in' | 'check_out' | 'late' | 'long_break', params: {
  staffName: string;
  branchName: string;
  time: string;
}) {
  const templates = {
    check_in: `✅ <b>${params.staffName}</b> пришёл на смену\n🏪 ${params.branchName}\n🕐 ${params.time}`,
    check_out: `🚪 <b>${params.staffName}</b> ушёл со смены\n🏪 ${params.branchName}\n🕐 ${params.time}`,
    late: `⚠️ <b>${params.staffName}</b> опоздал!\n🏪 ${params.branchName}\n🕐 ${params.time}`,
    long_break: `⏰ <b>${params.staffName}</b> слишком долго на перерыве!\n🏪 ${params.branchName}`,
  };
  return templates[type];
}
