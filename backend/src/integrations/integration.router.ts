import { Router, Request, Response, NextFunction } from 'express';
import { authenticate } from '../common/middleware/auth.middleware';
import { prisma } from '../prisma/client';

export const integrationRouter = Router();
integrationRouter.use(authenticate);

const AVAILABLE_INTEGRATIONS = [
  { type: 'gmail', name: 'Gmail', icon: '📧', category: 'Email', description: 'Send and receive emails automatically' },
  { type: 'slack', name: 'Slack', icon: '💬', category: 'Communication', description: 'Send messages and notifications to Slack' },
  { type: 'telegram', name: 'Telegram', icon: '✈️', category: 'Communication', description: 'Send Telegram bot messages' },
  { type: 'notion', name: 'Notion', icon: '📝', category: 'Productivity', description: 'Create and update Notion pages' },
  { type: 'hubspot', name: 'HubSpot', icon: '🎯', category: 'CRM', description: 'Manage contacts and deals in HubSpot' },
  { type: 'airtable', name: 'Airtable', icon: '📊', category: 'Database', description: 'Read and write Airtable records' },
  { type: 'stripe', name: 'Stripe', icon: '💳', category: 'Payments', description: 'Handle payment events and webhooks' },
  { type: 'github', name: 'GitHub', icon: '🐙', category: 'Development', description: 'React to GitHub events and actions' },
];

// GET /api/integrations
integrationRouter.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.userId;
    const userIntegrations = await prisma.integration.findMany({ where: { userId } });
    
    const integrations = AVAILABLE_INTEGRATIONS.map(avail => {
      const existing = userIntegrations.find(ui => ui.type === avail.type);
      return {
        ...avail,
        id: existing?.id,
        status: existing?.status || 'DISCONNECTED',
        connectedAt: existing?.createdAt,
      };
    });

    res.json({ success: true, data: integrations });
  } catch (error) { next(error); }
});

// POST /api/integrations/connect
integrationRouter.post('/connect', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.userId;
    const { type, config } = req.body;
    
    const available = AVAILABLE_INTEGRATIONS.find(a => a.type === type);
    if (!available) return res.status(400).json({ success: false, message: 'Unknown integration type' });

    const existing = await prisma.integration.findFirst({ where: { userId, type } });
    const integration = existing
      ? await prisma.integration.update({
          where: { id: existing.id },
          data: { status: 'CONNECTED', config: config || {} },
        })
      : await prisma.integration.create({
          data: {
            userId,
            type,
            name: available.name,
            status: 'CONNECTED',
            config: config || {},
          },
        });

    res.json({ success: true, data: integration });
  } catch (error) { next(error); }
});

// DELETE /api/integrations/:type
integrationRouter.delete('/:type', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.userId;
    await prisma.integration.deleteMany({ where: { userId, type: req.params.type } });
    res.json({ success: true, message: 'Integration disconnected' });
  } catch (error) { next(error); }
});
