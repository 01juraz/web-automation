import { prisma } from '../prisma/client';
import { AppError } from '../common/errors/app.error';
import { BotStep, BookingStatus } from '@prisma/client';
import { TelegramClient } from './telegram.client';
import { TelegramInlineKeyboardMarkup, TelegramUpdate } from './telegram.types';

type SessionPayload = {
  serviceId?: string;
  masterId?: string | 'any';
  dateISO?: string; // YYYY-MM-DD
  timeHM?: string; // HH:mm
  clientName?: string;
  clientPhone?: string;
  comment?: string;
};

const SESSION_TTL_MIN = 60;

export class TelegramBookingBotService {
  async handleUpdate(ownerUserId: string, update: TelegramUpdate, webhookSecret?: string, providedSecret?: string) {
    if (webhookSecret && webhookSecret !== providedSecret) {
      // Silent ignore to not leak anything
      return { ok: true };
    }

    const { chatId, userId, text, callbackData, callbackQueryId } = this.extract(update);
    if (!chatId) return { ok: true };

    const tg = await this.getTelegramClient(ownerUserId);
    if (!tg) throw new AppError('Telegram integration not connected', 400);

    if (callbackQueryId) {
      await tg.answerCallbackQuery(callbackQueryId);
    }

    const session = await this.getOrCreateSession(ownerUserId, String(chatId), userId ? String(userId) : undefined);

    // /start or reset
    if (text && (text.trim() === '/start' || text.trim().toLowerCase() === 'start')) {
      await this.resetSession(ownerUserId, String(chatId));
      const fresh = await this.getOrCreateSession(ownerUserId, String(chatId), userId ? String(userId) : undefined);
      await this.sendGreeting(tg, ownerUserId, chatId, fresh.step);
      return { ok: true };
    }

    // If user sends plain text, interpret depending on step
    if (text && !callbackData) {
      await this.handleTextInput(ownerUserId, chatId, tg, session, text);
      return { ok: true };
    }

    if (callbackData) {
      await this.handleCallback(ownerUserId, chatId, tg, session, callbackData);
      return { ok: true };
    }

    // Fallback: greet
    await this.sendGreeting(tg, ownerUserId, chatId, session.step);
    return { ok: true };
  }

  private extract(update: TelegramUpdate) {
    const message = update.message;
    const cb = update.callback_query;
    const chatId = cb?.message?.chat?.id ?? message?.chat?.id;
    const userId = cb?.from?.id ?? message?.from?.id;
    const text = message?.text;
    const callbackData = cb?.data;
    const callbackQueryId = cb?.id;
    return { chatId, userId, text, callbackData, callbackQueryId };
  }

  private async getTelegramClient(ownerUserId: string) {
    const integration = await prisma.integration.findFirst({
      where: { userId: ownerUserId, type: 'telegram', status: 'CONNECTED' },
    });
    const token = (integration?.config as any)?.botToken as string | undefined;
    if (!token) return null;
    return new TelegramClient(token);
  }

  private async getOrCreateSession(ownerUserId: string, telegramChatId: string, telegramUserId?: string) {
    const now = new Date();
    const expiresAt = new Date(now.getTime() + SESSION_TTL_MIN * 60_000);
    return prisma.botSession.upsert({
      where: { userId_telegramChatId: { userId: ownerUserId, telegramChatId } },
      create: {
        userId: ownerUserId,
        telegramChatId,
        telegramUserId,
        step: BotStep.START,
        payload: {},
        expiresAt,
      },
      update: {
        telegramUserId,
        expiresAt,
      },
    });
  }

  private async updateSession(ownerUserId: string, telegramChatId: string, patch: Partial<{ step: BotStep; payload: SessionPayload }>) {
    const now = new Date();
    const expiresAt = new Date(now.getTime() + SESSION_TTL_MIN * 60_000);
    return prisma.botSession.update({
      where: { userId_telegramChatId: { userId: ownerUserId, telegramChatId } },
      data: {
        ...(patch.step ? { step: patch.step } : {}),
        ...(patch.payload ? { payload: patch.payload as any } : {}),
        expiresAt,
      },
    });
  }

  private async resetSession(ownerUserId: string, telegramChatId: string) {
    await prisma.botSession.updateMany({
      where: { userId: ownerUserId, telegramChatId },
      data: { step: BotStep.START, payload: {}, expiresAt: new Date(Date.now() + SESSION_TTL_MIN * 60_000) },
    });
  }

  private async sendGreeting(tg: TelegramClient, ownerUserId: string, chatId: number, step: BotStep) {
    if (step === BotStep.START) {
      await this.safeSend(
        tg,
        chatId,
        'Здравствуйте! Помогу вам записаться на услугу.\n\nВыберите интересующую услугу.',
        await this.servicesKeyboard(ownerUserId)
      );
    } else {
      await this.safeSend(tg, chatId, 'Продолжим запись. Если хотите начать заново — отправьте /start');
    }
  }

  private async safeSend(tg: TelegramClient, chatId: number, text: string, markup?: TelegramInlineKeyboardMarkup) {
    try {
      await tg.sendMessage(chatId, text, markup);
    } catch {
      // do not fail webhook on network issues; Telegram will retry aggressively
    }
  }

  private async handleTextInput(ownerUserId: string, chatId: number, tg: TelegramClient, session: any, text: string) {
    const payload = (session.payload || {}) as SessionPayload;
    const t = text.trim();

    switch (session.step as BotStep) {
      case BotStep.COLLECT_NAME: {
        payload.clientName = t;
        await this.updateSession(ownerUserId, String(chatId), { step: BotStep.COLLECT_PHONE, payload });
        await tg.sendMessage(chatId, 'Введите номер телефона (например: +79991234567).');
        return;
      }
      case BotStep.COLLECT_PHONE: {
        payload.clientPhone = t;
        await this.updateSession(ownerUserId, String(chatId), { step: BotStep.CONFIRM, payload });
        await this.sendConfirmation(tg, chatId, ownerUserId, payload);
        return;
      }
      default: {
        // If user types anything outside expected step, guide them.
        await tg.sendMessage(chatId, 'Пожалуйста, используйте кнопки для выбора. Чтобы начать заново — /start');
        return;
      }
    }
  }

  private async handleCallback(ownerUserId: string, chatId: number, tg: TelegramClient, session: any, data: string) {
    const payload = (session.payload || {}) as SessionPayload;

    if (data === 'noop') {
      await tg.sendMessage(chatId, 'Нажмите /start чтобы начать запись.');
      return;
    }

    if (data.startsWith('service:')) {
      payload.serviceId = data.split(':')[1];
      await this.updateSession(ownerUserId, String(chatId), { step: BotStep.CHOOSE_MASTER, payload });
      await tg.sendMessage(chatId, 'Выберите мастера.', await this.mastersKeyboard(ownerUserId, payload.serviceId));
      return;
    }

    if (data.startsWith('master:')) {
      const v = data.split(':')[1];
      payload.masterId = v === 'any' ? 'any' : v;
      await this.updateSession(ownerUserId, String(chatId), { step: BotStep.CHOOSE_DATE, payload });
      await tg.sendMessage(chatId, 'Выберите дату.', await this.datesKeyboard());
      return;
    }

    if (data.startsWith('date:')) {
      payload.dateISO = data.split(':')[1];
      await this.updateSession(ownerUserId, String(chatId), { step: BotStep.CHOOSE_TIME, payload });
      const times = await this.getAvailableTimes(ownerUserId, payload);
      if (times.length === 0) {
        await tg.sendMessage(chatId, 'На эту дату нет свободного времени. Выберите другую дату.', await this.datesKeyboard());
        return;
      }
      await tg.sendMessage(chatId, 'Выберите время.', this.timesKeyboard(times));
      return;
    }

    if (data.startsWith('time:')) {
      payload.timeHM = data.split(':')[1];
      await this.updateSession(ownerUserId, String(chatId), { step: BotStep.COLLECT_NAME, payload });
      await tg.sendMessage(chatId, 'Как вас зовут?');
      return;
    }

    if (data === 'confirm:yes') {
      await this.createBooking(ownerUserId, chatId, payload, session.telegramUserId);
      await this.resetSession(ownerUserId, String(chatId));
      await tg.sendMessage(chatId, 'Готово! Вы записаны. Если хотите записаться ещё раз — /start');
      return;
    }

    if (data === 'confirm:no') {
      await this.updateSession(ownerUserId, String(chatId), { step: BotStep.CHOOSE_SERVICE, payload: {} });
      await tg.sendMessage(chatId, 'Ок, начнём заново. Выберите услугу.', await this.servicesKeyboard(ownerUserId));
      return;
    }

    await tg.sendMessage(chatId, 'Не понял выбор. Нажмите /start чтобы начать заново.');
  }

  private async servicesKeyboard(ownerUserId: string): Promise<TelegramInlineKeyboardMarkup> {
    const services = await prisma.service.findMany({
      where: { userId: ownerUserId, active: true },
      orderBy: { name: 'asc' },
      take: 20,
    });
    if (services.length === 0) {
      return { inline_keyboard: [[{ text: 'Нет услуг (добавь в админке)', callback_data: 'noop' }]] };
    }
    return {
      inline_keyboard: services.map((s) => [{ text: s.name, callback_data: `service:${s.id}` }]),
    };
  }

  private async mastersKeyboard(ownerUserId: string, serviceId: string): Promise<TelegramInlineKeyboardMarkup> {
    const links = await prisma.masterService.findMany({
      where: { serviceId, master: { userId: ownerUserId, active: true } },
      include: { master: true },
      orderBy: { master: { name: 'asc' } },
      take: 20,
    });
    const buttons = links.map(l => [{ text: l.master.name, callback_data: `master:${l.masterId}` }]);
    buttons.push([{ text: 'Любой мастер', callback_data: 'master:any' }]);
    return { inline_keyboard: buttons };
  }

  private async datesKeyboard(): Promise<TelegramInlineKeyboardMarkup> {
    const days: TelegramInlineKeyboardMarkup['inline_keyboard'] = [];
    const now = new Date();
    for (let i = 0; i < 7; i++) {
      const d = new Date(now.getTime() + i * 86400_000);
      const iso = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('ru-RU', { weekday: 'short', month: 'short', day: '2-digit' });
      days.push([{ text: label, callback_data: `date:${iso}` }]);
    }
    return { inline_keyboard: days };
  }

  private timesKeyboard(times: string[]): TelegramInlineKeyboardMarkup {
    const rows: TelegramInlineKeyboardMarkup['inline_keyboard'] = [];
    for (const t of times) rows.push([{ text: t, callback_data: `time:${t}` }]);
    return { inline_keyboard: rows };
  }

  private async sendConfirmation(tg: TelegramClient, chatId: number, ownerUserId: string, payload: SessionPayload) {
    const service = payload.serviceId
      ? await prisma.service.findFirst({ where: { id: payload.serviceId, userId: ownerUserId } })
      : null;
    const master = payload.masterId && payload.masterId !== 'any'
      ? await prisma.master.findFirst({ where: { id: payload.masterId, userId: ownerUserId } })
      : null;

    const summary = [
      'Подтвердите запись:',
      `Услуга: ${service?.name || '—'}`,
      `Мастер: ${payload.masterId === 'any' ? 'Любой' : (master?.name || '—')}`,
      `Дата: ${payload.dateISO || '—'}`,
      `Время: ${payload.timeHM || '—'}`,
      `Имя: ${payload.clientName || '—'}`,
      `Телефон: ${payload.clientPhone || '—'}`,
    ].join('\n');

    await tg.sendMessage(chatId, summary, {
      inline_keyboard: [
        [{ text: 'Подтвердить', callback_data: 'confirm:yes' }],
        [{ text: 'Изменить', callback_data: 'confirm:no' }],
      ],
    });
  }

  /**
   * NOTE: this is a minimal availability stub for now.
   * Next todo will implement full availability + conflict protection.
   */
  private async getAvailableTimes(ownerUserId: string, payload: SessionPayload): Promise<string[]> {
    if (!payload.dateISO || !payload.serviceId) return [];

    // Default: show some times; filter out already booked for selected master/date.
    const candidates = ['10:00', '11:00', '12:00', '13:30', '15:00', '16:30', '18:00'];
    const startOfDay = new Date(`${payload.dateISO}T00:00:00.000Z`);
    const endOfDay = new Date(`${payload.dateISO}T23:59:59.999Z`);

    const where: any = {
      userId: ownerUserId,
      status: BookingStatus.CONFIRMED,
      startAt: { gte: startOfDay, lte: endOfDay },
    };
    if (payload.masterId && payload.masterId !== 'any') where.masterId = payload.masterId;

    const booked = await prisma.booking.findMany({ where, select: { startAt: true } });
    const bookedSet = new Set(booked.map(b => b.startAt.toISOString().slice(11, 16)));
    return candidates.filter(t => !bookedSet.has(t));
  }

  private async createBooking(ownerUserId: string, chatId: number, payload: SessionPayload, telegramUserId?: string) {
    if (!payload.serviceId || !payload.dateISO || !payload.timeHM || !payload.clientName || !payload.clientPhone) {
      throw new AppError('Incomplete booking data', 400);
    }

    const service = await prisma.service.findFirst({ where: { id: payload.serviceId, userId: ownerUserId } });
    if (!service) throw new AppError('Service not found', 404);

    const startAt = new Date(`${payload.dateISO}T${payload.timeHM}:00.000Z`);
    const endAt = new Date(startAt.getTime() + service.durationMin * 60_000);

    // Minimal conflict protection: unique by (masterId,startAt) is not in schema; enforce by query.
    if (payload.masterId && payload.masterId !== 'any') {
      const conflict = await prisma.booking.findFirst({
        where: {
          userId: ownerUserId,
          masterId: payload.masterId,
          status: BookingStatus.CONFIRMED,
          OR: [
            { startAt: { lt: endAt }, endAt: { gt: startAt } },
          ],
        },
      });
      if (conflict) throw new AppError('Slot already booked', 409);
    }

    await prisma.booking.create({
      data: {
        userId: ownerUserId,
        serviceId: payload.serviceId,
        masterId: payload.masterId && payload.masterId !== 'any' ? payload.masterId : null,
        status: BookingStatus.CONFIRMED,
        startAt,
        endAt,
        clientName: payload.clientName,
        clientPhone: payload.clientPhone,
        clientComment: payload.comment,
        telegramChatId: String(chatId),
        telegramUserId,
      },
    });
  }
}

export const telegramBookingBotService = new TelegramBookingBotService();

