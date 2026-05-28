import { Router, Request, Response, NextFunction } from 'express';
import { authenticate } from '../common/middleware/auth.middleware';
import { workflowService } from './workflow.service';

export const workflowRouter = Router();
workflowRouter.use(authenticate);

// GET /api/workflows
workflowRouter.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const result = await workflowService.findAll((req as any).user.userId, page, limit);
    res.json({ success: true, ...result });
  } catch (error) { next(error); }
});

// GET /api/workflows/stats
workflowRouter.get('/stats', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const stats = await workflowService.getStats((req as any).user.userId);
    res.json({ success: true, data: stats });
  } catch (error) { next(error); }
});

// GET /api/workflows/:id
workflowRouter.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workflow = await workflowService.findById(req.params.id, (req as any).user.userId);
    res.json({ success: true, data: workflow });
  } catch (error) { next(error); }
});

// POST /api/workflows
workflowRouter.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workflow = await workflowService.create((req as any).user.userId, req.body);
    res.status(201).json({ success: true, data: workflow });
  } catch (error) { next(error); }
});

// PUT /api/workflows/:id
workflowRouter.put('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const workflow = await workflowService.update(req.params.id, (req as any).user.userId, req.body);
    res.json({ success: true, data: workflow });
  } catch (error) { next(error); }
});

// DELETE /api/workflows/:id
workflowRouter.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await workflowService.delete(req.params.id, (req as any).user.userId);
    res.json({ success: true, message: 'Workflow deleted' });
  } catch (error) { next(error); }
});
