import { AppError } from '../common/errors/app.error';
import { TelegramInlineKeyboardMarkup } from './telegram.types';

export class TelegramClient {
  constructor(private botToken: string) {}

  private get baseUrl() {
    return `https://api.telegram.org/bot${this.botToken}`;
  }

  async sendMessage(chatId: string | number, text: string, markup?: TelegramInlineKeyboardMarkup) {
    // Allow local/mock operation without real network calls
    if (!this.botToken || this.botToken.startsWith('000:') || this.botToken.toUpperCase() === 'MOCK') {
      return { ok: true, result: { chat_id: chatId, text, reply_markup: markup } };
    }

    const res = await fetch(`${this.baseUrl}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'HTML',
        reply_markup: markup,
      }),
    });

    if (!res.ok) {
      const body = await res.text().catch(() => '');
      throw new AppError(`Telegram sendMessage failed: ${res.status} ${body}`, 502);
    }

    return res.json();
  }

  async answerCallbackQuery(callbackQueryId: string) {
    const res = await fetch(`${this.baseUrl}/answerCallbackQuery`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ callback_query_id: callbackQueryId }),
    });
    if (!res.ok) return;
  }
}

