import { Router, Request, Response, NextFunction } from 'express';
import { prisma } from '../prisma/client';
import { telegramBookingBotService } from './telegram.service';

export const telegramRouter = Router();

/**
 * Telegram webhook for a specific tenant (owner user).
 * Security: if integration.config.webhookSecret is set, request must include ?secret=... .
 *
 * POST /api/telegram/webhook/:userId?secret=...
 */
telegramRouter.post('/webhook/:userId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const ownerUserId = req.params.userId;
    const integration = await prisma.integration.findFirst({
      where: { userId: ownerUserId, type: 'telegram', status: 'CONNECTED' },
      select: { config: true },
    });
    const webhookSecret = (integration?.config as any)?.webhookSecret as string | undefined;
    const providedSecret = (req.query.secret as string | undefined) || undefined;

    await telegramBookingBotService.handleUpdate(ownerUserId, req.body, webhookSecret, providedSecret);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

