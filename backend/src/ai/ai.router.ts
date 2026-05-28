import { Router, Request, Response, NextFunction } from 'express';
import { authenticate } from '../common/middleware/auth.middleware';
import { aiService } from './ai.service';

export const aiRouter = Router();
aiRouter.use(authenticate);

aiRouter.post('/summarize', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await aiService.summarizeText(req.body.text);
    res.json({ success: true, data: result });
  } catch (error) { next(error); }
});

aiRouter.post('/classify', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await aiService.classifyText(req.body.text, req.body.categories);
    res.json({ success: true, data: result });
  } catch (error) { next(error); }
});

aiRouter.post('/reply', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await aiService.generateReply(req.body.context, req.body.tone);
    res.json({ success: true, data: result });
  } catch (error) { next(error); }
});

aiRouter.post('/extract', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await aiService.extractData(req.body.text);
    res.json({ success: true, data: result });
  } catch (error) { next(error); }
});
