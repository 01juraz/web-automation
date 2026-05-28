import { prisma } from '../prisma/client';
import { AppError } from '../common/errors/app.error';
import { WorkflowStatus } from '@prisma/client';

export interface CreateWorkflowDto {
  name: string;
  description?: string;
  nodes?: NodeDto[];
}

export interface NodeDto {
  /**
   * Important: we must persist the workflow-node id from the frontend.
   * ExecutionEngine resolves next nodes by matching `nextNodes[]` to `allNodes[].id`.
   * Without sending `id`, Prisma auto-generates ids and the graph breaks.
   */
  id?: string;
  type: string;
  label: string;
  positionX: number;
  positionY: number;
  config: Record<string, any>;
  nextNodes: string[];
}

export interface UpdateWorkflowDto {
  name?: string;
  description?: string;
  status?: WorkflowStatus;
  nodes?: NodeDto[];
}

export class WorkflowService {
  async findAll(userId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [workflows, total] = await Promise.all([
      prisma.workflow.findMany({
        where: { userId },
        include: {
          nodes: true,
          _count: { select: { executions: true } },
        },
        orderBy: { updatedAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.workflow.count({ where: { userId } }),
    ]);

    return {
      data: workflows,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async findById(id: string, userId: string) {
    const workflow = await prisma.workflow.findFirst({
      where: { id, userId },
      include: {
        nodes: true,
        executions: {
          orderBy: { startedAt: 'desc' },
          take: 10,
        },
      },
    });
    if (!workflow) throw new AppError('Workflow not found', 404);
    return workflow;
  }

  async create(userId: string, dto: CreateWorkflowDto) {
    const workflow = await prisma.workflow.create({
      data: {
        name: dto.name,
        description: dto.description,
        userId,
        nodes: dto.nodes ? {
          create: dto.nodes.map(n => ({
            ...(n.id ? { id: n.id } : {}),
            type: n.type as any,
            label: n.label,
            positionX: n.positionX,
            positionY: n.positionY,
            config: n.config,
            nextNodes: n.nextNodes,
          })),
        } : undefined,
      },
      include: { nodes: true },
    });
    return workflow;
  }

  async update(id: string, userId: string, dto: UpdateWorkflowDto) {
    await this.findById(id, userId);

    if (dto.nodes !== undefined) {
      await prisma.workflowNode.deleteMany({ where: { workflowId: id } });
    }

    const workflow = await prisma.workflow.update({
      where: { id },
      data: {
        name: dto.name,
        description: dto.description,
        status: dto.status,
        nodes: dto.nodes ? {
          create: dto.nodes.map(n => ({
            ...(n.id ? { id: n.id } : {}),
            type: n.type as any,
            label: n.label,
            positionX: n.positionX,
            positionY: n.positionY,
            config: n.config,
            nextNodes: n.nextNodes,
          })),
        } : undefined,
      },
      include: { nodes: true },
    });
    return workflow;
  }

  async delete(id: string, userId: string) {
    await this.findById(id, userId);
    await prisma.workflow.delete({ where: { id } });
  }

  async getStats(userId: string) {
    const [total, active, totalExecutions, successExecutions] = await Promise.all([
      prisma.workflow.count({ where: { userId } }),
      prisma.workflow.count({ where: { userId, status: 'ACTIVE' } }),
      prisma.execution.count({
        where: { workflow: { userId } },
      }),
      prisma.execution.count({
        where: { workflow: { userId }, status: 'SUCCESS' },
      }),
    ]);

    const recentExecutions = await prisma.execution.findMany({
      where: { workflow: { userId } },
      orderBy: { startedAt: 'desc' },
      take: 7,
      select: {
        startedAt: true,
        status: true,
        duration: true,
      },
    });

    return {
      totalWorkflows: total,
      activeWorkflows: active,
      totalExecutions,
      successRate: totalExecutions > 0 ? Math.round((successExecutions / totalExecutions) * 100) : 0,
      recentExecutions,
    };
  }
}

export const workflowService = new WorkflowService();
