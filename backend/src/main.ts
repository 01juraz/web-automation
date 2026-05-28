import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { authRouter } from './auth/auth.router';
import { workflowRouter } from './workflows/workflow.router';
import { executionRouter } from './executions/execution.router';
import { integrationRouter } from './integrations/integration.router';
import { logsRouter } from './logs/logs.router';
import { aiRouter } from './ai/ai.router';
import { telegramRouter } from './telegram/telegram.router';
import { errorHandler } from './common/middleware/error.middleware';
import { prisma } from './prisma/client';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors({
  origin: true,
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(morgan('combined'));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', version: '1.0.0', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/auth', authRouter);
app.use('/api/workflows', workflowRouter);
app.use('/api/executions', executionRouter);
app.use('/api/integrations', integrationRouter);
app.use('/api/logs', logsRouter);
app.use('/api/ai', aiRouter);
app.use('/api/telegram', telegramRouter);

// Error handler
app.use(errorHandler);

// Start server
async function bootstrap() {
  try {
    await prisma.$connect();
    console.log('✅ Database connected');
    
    app.listen(PORT, () => {
      console.log(`🚀 FlowPilot API running on http://localhost:${PORT}`);
      console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

bootstrap();

export default app;
