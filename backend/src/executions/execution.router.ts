import { Router, Request, Response, NextFunction } from 'express';
import { authenticate } from '../common/middleware/auth.middleware';
import { executionEngine } from './execution.engine';
import { prisma } from '../prisma/client';

export const executionRouter = Router();
executionRouter.use(authenticate);

// POST /api/executions/run/:workflowId
executionRouter.post('/run/:workflowId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await executionEngine.run(req.params.workflowId, req.body);
    res.json({ success: true, data: result });
  } catch (error) { next(error); }
});

// GET /api/executions
executionRouter.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const skip = (page - 1) * limit;
    const userId = (req as any).user.userId;

    const [executions, total] = await Promise.all([
      prisma.execution.findMany({
        where: { workflow: { userId } },
        include: { workflow: { select: { id: true, name: true } } },
        orderBy: { startedAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.execution.count({ where: { workflow: { userId } } }),
    ]);

    res.json({
      success: true,
      data: executions,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) { next(error); }
});

// GET /api/executions/:id
executionRouter.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const execution = await prisma.execution.findFirst({
      where: { id: req.params.id, workflow: { userId: (req as any).user.userId } },
      include: {
        workflow: true,
        logs: { orderBy: { createdAt: 'asc' } },
      },
    });
    if (!execution) return res.status(404).json({ success: false, message: 'Execution not found' });
    res.json({ success: true, data: execution });
  } catch (error) { next(error); }
});
