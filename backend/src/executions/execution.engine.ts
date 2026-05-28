import { prisma } from '../prisma/client';
import { aiService } from '../ai/ai.service';
import { AppError } from '../common/errors/app.error';
import { ExecutionStatus, NodeType } from '@prisma/client';

interface ExecutionContext {
  executionId: string;
  workflowId: string;
  data: Record<string, any>;
  logs: LogEntry[];
}

interface LogEntry {
  level: string;
  message: string;
  nodeId?: string;
  nodeType?: string;
  data?: any;
}

export class ExecutionEngine {
  async run(workflowId: string, inputData: Record<string, any> = {}) {
    const workflow = await prisma.workflow.findFirst({
      where: { id: workflowId },
      include: { nodes: true },
    });

    if (!workflow) throw new AppError('Workflow not found', 404);

    const execution = await prisma.execution.create({
      data: {
        workflowId,
        status: ExecutionStatus.RUNNING,
        inputData,
      },
    });

    const ctx: ExecutionContext = {
      executionId: execution.id,
      workflowId,
      data: { ...inputData },
      logs: [],
    };

    const startTime = Date.now();

    try {
      // Find trigger node
      const triggerNode = workflow.nodes.find(n => n.type === NodeType.TRIGGER);
      if (!triggerNode) throw new Error('No trigger node found in workflow');

      ctx.logs.push({ level: 'info', message: `Workflow "${workflow.name}" started`, data: inputData });

      // Execute nodes sequentially
      await this.executeNode(ctx, triggerNode, workflow.nodes);

      const duration = Date.now() - startTime;
      await this.finalizeExecution(ctx, ExecutionStatus.SUCCESS, duration);
      await prisma.workflow.update({
        where: { id: workflowId },
        data: { lastRunAt: new Date(), runCount: { increment: 1 } },
      });

      return { executionId: execution.id, status: 'SUCCESS', duration };
    } catch (error: any) {
      const duration = Date.now() - startTime;
      await this.finalizeExecution(ctx, ExecutionStatus.FAILED, duration, error.message);
      return { executionId: execution.id, status: 'FAILED', error: error.message, duration };
    }
  }

  private async executeNode(
    ctx: ExecutionContext,
    node: any,
    allNodes: any[]
  ): Promise<void> {
    ctx.logs.push({
      level: 'info',
      message: `Executing node: ${node.label}`,
      nodeId: node.id,
      nodeType: node.type,
    });

    try {
      switch (node.type as NodeType) {
        case NodeType.TRIGGER:
          await this.executeTrigger(ctx, node);
          break;
        case NodeType.AI_PROCESS:
          await this.executeAIProcess(ctx, node);
          break;
        case NodeType.DELAY:
          await this.executeDelay(ctx, node);
          break;
        case NodeType.EMAIL:
          await this.executeEmail(ctx, node);
          break;
        case NodeType.TELEGRAM:
          await this.executeTelegram(ctx, node);
          break;
        case NodeType.CONDITION:
          await this.executeCondition(ctx, node, allNodes);
          return; // Condition handles its own next-node routing
        case NodeType.WEBHOOK:
          await this.executeWebhook(ctx, node);
          break;
        case NodeType.DATABASE:
          await this.executeDatabase(ctx, node);
          break;
      }

      ctx.logs.push({
        level: 'success',
        message: `Node "${node.label}" completed`,
        nodeId: node.id,
        nodeType: node.type,
        data: ctx.data,
      });

      // Execute next nodes
      for (const nextNodeId of node.nextNodes) {
        const nextNode = allNodes.find(n => n.id === nextNodeId);
        if (nextNode) await this.executeNode(ctx, nextNode, allNodes);
      }
    } catch (error: any) {
      ctx.logs.push({
        level: 'error',
        message: `Node "${node.label}" failed: ${error.message}`,
        nodeId: node.id,
        nodeType: node.type,
      });
      throw error;
    }
  }

  private async executeTrigger(ctx: ExecutionContext, node: any) {
    ctx.data.triggeredAt = new Date().toISOString();
    ctx.data.triggerType = node.config?.triggerType || 'manual';
  }

  private async executeAIProcess(ctx: ExecutionContext, node: any) {
    const action = node.config?.action || 'summarize';
    const inputText = ctx.data.text || ctx.data.body || JSON.stringify(ctx.data);

    let result;
    switch (action) {
      case 'summarize':
        result = await aiService.summarizeText(inputText);
        break;
      case 'classify':
        result = await aiService.classifyText(inputText, node.config?.categories);
        break;
      case 'reply':
        result = await aiService.generateReply(inputText, node.config?.tone);
        break;
      case 'extract':
        result = await aiService.extractData(inputText);
        break;
      default:
        result = await aiService.summarizeText(inputText);
    }

    ctx.data.aiResult = result;
    ctx.data.processedAt = new Date().toISOString();
  }

  private async executeDelay(ctx: ExecutionContext, node: any) {
    const ms = (node.config?.seconds || 1) * 1000;
    const cappedMs = Math.min(ms, 5000); // Cap at 5s in execution
    await new Promise(resolve => setTimeout(resolve, cappedMs));
    ctx.data.delayedUntil = new Date().toISOString();
  }

  private async executeEmail(ctx: ExecutionContext, node: any) {
    // Mock email sending
    ctx.data.emailSent = {
      to: node.config?.to || 'recipient@example.com',
      subject: node.config?.subject || 'FlowPilot Notification',
      sentAt: new Date().toISOString(),
      messageId: `fp-${Date.now()}`,
    };
  }

  private async executeTelegram(ctx: ExecutionContext, node: any) {
    // Mock Telegram notification
    ctx.data.telegramSent = {
      chatId: node.config?.chatId || '-100123456789',
      message: node.config?.message || `Workflow update: ${JSON.stringify(ctx.data).slice(0, 100)}`,
      sentAt: new Date().toISOString(),
    };
  }

  private async executeCondition(ctx: ExecutionContext, node: any, allNodes: any[]) {
    const field = node.config?.field || 'status';
    const operator = node.config?.operator || 'equals';
    const value = node.config?.value;
    
    const fieldValue = this.getNestedValue(ctx.data, field);
    const conditionMet = this.evaluateCondition(fieldValue, operator, value);

    ctx.data.conditionResult = conditionMet;
    ctx.logs.push({
      level: 'info',
      message: `Condition "${field} ${operator} ${value}": ${conditionMet}`,
      nodeId: node.id,
    });

    const nextNodeId = conditionMet
      ? node.config?.trueNodeId
      : node.config?.falseNodeId;

    if (nextNodeId) {
      const nextNode = allNodes.find(n => n.id === nextNodeId);
      if (nextNode) await this.executeNode(ctx, nextNode, allNodes);
    }
  }

  private async executeWebhook(ctx: ExecutionContext, node: any) {
    const url = node.config?.url;
    if (!url) return;

    try {
      const response = await fetch(url, {
        method: node.config?.method || 'POST',
        headers: { 'Content-Type': 'application/json', ...node.config?.headers },
        body: JSON.stringify(ctx.data),
      });
      ctx.data.webhookResponse = { status: response.status, ok: response.ok };
    } catch (err: any) {
      ctx.data.webhookResponse = { error: err.message };
    }
  }

  private async executeDatabase(ctx: ExecutionContext, node: any) {
    ctx.data.dbRecord = {
      id: `rec_${Date.now()}`,
      table: node.config?.table || 'records',
      operation: node.config?.operation || 'insert',
      timestamp: new Date().toISOString(),
    };
  }

  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((cur, key) => cur?.[key], obj);
  }

  private evaluateCondition(value: any, operator: string, target: any): boolean {
    switch (operator) {
      case 'equals': return value === target;
      case 'notEquals': return value !== target;
      case 'contains': return String(value).includes(String(target));
      case 'greaterThan': return Number(value) > Number(target);
      case 'lessThan': return Number(value) < Number(target);
      case 'exists': return value !== undefined && value !== null;
      default: return false;
    }
  }

  private async finalizeExecution(
    ctx: ExecutionContext,
    status: ExecutionStatus,
    duration: number,
    error?: string
  ) {
    await prisma.execution.update({
      where: { id: ctx.executionId },
      data: {
        status,
        finishedAt: new Date(),
        duration,
        error,
        outputData: ctx.data,
        logs: {
          create: ctx.logs.map(log => ({
            level: log.level,
            message: log.message,
            nodeId: log.nodeId,
            nodeType: log.nodeType as any,
            data: log.data || {},
          })),
        },
      },
    });
  }
}

export const executionEngine = new ExecutionEngine();
