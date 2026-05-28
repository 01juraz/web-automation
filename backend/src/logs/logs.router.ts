import { Router, Request, Response, NextFunction } from 'express';
import { authenticate } from '../common/middleware/auth.middleware';
import { prisma } from '../prisma/client';

export const logsRouter = Router();
logsRouter.use(authenticate);

// GET /api/logs
logsRouter.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.userId;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 50;
    const level = req.query.level as string;
    const skip = (page - 1) * limit;

    const where: any = {
      execution: { workflow: { userId } },
    };
    if (level) where.level = level;

    const [logs, total] = await Promise.all([
      prisma.log.findMany({
        where,
        include: {
          execution: {
            select: {
              id: true,
              status: true,
              workflow: { select: { id: true, name: true } },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.log.count({ where }),
    ]);

    res.json({
      success: true,
      data: logs,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) { next(error); }
});
