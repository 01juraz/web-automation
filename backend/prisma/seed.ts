import { PrismaClient, WorkflowStatus, ExecutionStatus, NodeType, IntegrationStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding FlowPilot AI database...');

  // Clean up
  await prisma.log.deleteMany();
  await prisma.execution.deleteMany();
  await prisma.workflowNode.deleteMany();
  await prisma.workflow.deleteMany();
  await prisma.integration.deleteMany();
  await prisma.apiKey.deleteMany();
  await prisma.user.deleteMany();

  // Create users
  const adminPassword = await bcrypt.hash('admin123', 12);
  const userPassword = await bcrypt.hash('demo1234', 12);

  const admin = await prisma.user.create({
    data: {
      email: 'admin@flowpilot.ai',
      name: 'Alex Morgan',
      passwordHash: adminPassword,
      role: 'ADMIN',
    },
  });

  const demoUser = await prisma.user.create({
    data: {
      email: 'demo@flowpilot.ai',
      name: 'Jordan Chen',
      passwordHash: userPassword,
      role: 'USER',
    },
  });

  console.log('✅ Users created');

  // Create workflows for demo user
  const emailWorkflow = await prisma.workflow.create({
    data: {
      name: 'AI Email Classifier',
      description: 'Automatically classify and route incoming emails using AI',
      status: WorkflowStatus.ACTIVE,
      userId: demoUser.id,
      runCount: 284,
      lastRunAt: new Date(Date.now() - 1000 * 60 * 15),
      nodes: {
        create: [
          {
            type: NodeType.TRIGGER,
            label: 'Email Received',
            positionX: 100,
            positionY: 200,
            config: { triggerType: 'email', filter: 'all' },
            nextNodes: [],
          },
          {
            type: NodeType.AI_PROCESS,
            label: 'Classify Email',
            positionX: 350,
            positionY: 200,
            config: { action: 'classify', categories: ['Support', 'Sales', 'Billing', 'General'] },
            nextNodes: [],
          },
          {
            type: NodeType.CONDITION,
            label: 'High Priority?',
            positionX: 600,
            positionY: 200,
            config: { field: 'aiResult.priority', operator: 'equals', value: 'high' },
            nextNodes: [],
          },
          {
            type: NodeType.EMAIL,
            label: 'Send to Support',
            positionX: 850,
            positionY: 150,
            config: { to: 'support@company.com', subject: 'New {{category}} ticket' },
            nextNodes: [],
          },
          {
            type: NodeType.TELEGRAM,
            label: 'Alert Manager',
            positionX: 850,
            positionY: 280,
            config: { chatId: '-100987654321', message: '🚨 High priority ticket received!' },
            nextNodes: [],
          },
        ],
      },
    },
  });

  const crmWorkflow = await prisma.workflow.create({
    data: {
      name: 'CRM Lead Enrichment',
      description: 'Enrich new CRM leads with AI-generated insights and auto-assign',
      status: WorkflowStatus.ACTIVE,
      userId: demoUser.id,
      runCount: 143,
      lastRunAt: new Date(Date.now() - 1000 * 60 * 60 * 2),
      nodes: {
        create: [
          {
            type: NodeType.TRIGGER,
            label: 'New Lead Created',
            positionX: 100,
            positionY: 200,
            config: { triggerType: 'webhook', source: 'hubspot' },
            nextNodes: [],
          },
          {
            type: NodeType.AI_PROCESS,
            label: 'Extract Lead Info',
            positionX: 350,
            positionY: 200,
            config: { action: 'extract' },
            nextNodes: [],
          },
          {
            type: NodeType.AI_PROCESS,
            label: 'Generate Summary',
            positionX: 600,
            positionY: 200,
            config: { action: 'summarize' },
            nextNodes: [],
          },
          {
            type: NodeType.DATABASE,
            label: 'Update CRM Record',
            positionX: 850,
            positionY: 200,
            config: { table: 'leads', operation: 'update' },
            nextNodes: [],
          },
          {
            type: NodeType.EMAIL,
            label: 'Notify Sales Rep',
            positionX: 1100,
            positionY: 200,
            config: { to: 'sales@company.com', subject: 'New enriched lead ready' },
            nextNodes: [],
          },
        ],
      },
    },
  });

  const reportWorkflow = await prisma.workflow.create({
    data: {
      name: 'Daily Report Generator',
      description: 'Generate and distribute AI-powered daily business reports',
      status: WorkflowStatus.ACTIVE,
      userId: demoUser.id,
      runCount: 62,
      lastRunAt: new Date(Date.now() - 1000 * 60 * 60 * 24),
      nodes: {
        create: [
          {
            type: NodeType.TRIGGER,
            label: 'Schedule: 8 AM Daily',
            positionX: 100,
            positionY: 200,
            config: { triggerType: 'schedule', cron: '0 8 * * *' },
            nextNodes: [],
          },
          {
            type: NodeType.DATABASE,
            label: 'Fetch Daily Data',
            positionX: 350,
            positionY: 200,
            config: { table: 'analytics', operation: 'query' },
            nextNodes: [],
          },
          {
            type: NodeType.AI_PROCESS,
            label: 'Generate AI Summary',
            positionX: 600,
            positionY: 200,
            config: { action: 'summarize' },
            nextNodes: [],
          },
          {
            type: NodeType.EMAIL,
            label: 'Email to Stakeholders',
            positionX: 850,
            positionY: 150,
            config: { to: 'team@company.com', subject: 'Daily Business Report - {{date}}' },
            nextNodes: [],
          },
          {
            type: NodeType.TELEGRAM,
            label: 'Post to Slack Channel',
            positionX: 850,
            positionY: 280,
            config: { channel: '#reports', message: '📊 Daily report ready!' },
            nextNodes: [],
          },
        ],
      },
    },
  });

  const draftWorkflow = await prisma.workflow.create({
    data: {
      name: 'Customer Support Auto-Reply',
      description: 'AI-powered first response to customer support tickets',
      status: WorkflowStatus.DRAFT,
      userId: demoUser.id,
      runCount: 0,
      nodes: {
        create: [
          {
            type: NodeType.TRIGGER,
            label: 'Support Ticket Created',
            positionX: 100,
            positionY: 200,
            config: { triggerType: 'webhook' },
            nextNodes: [],
          },
          {
            type: NodeType.AI_PROCESS,
            label: 'Generate Auto-Reply',
            positionX: 350,
            positionY: 200,
            config: { action: 'reply', tone: 'professional' },
            nextNodes: [],
          },
        ],
      },
    },
  });

  console.log('✅ Workflows created');

  // Create executions
  const statuses = [ExecutionStatus.SUCCESS, ExecutionStatus.SUCCESS, ExecutionStatus.SUCCESS, ExecutionStatus.FAILED];
  
  for (const workflow of [emailWorkflow, crmWorkflow, reportWorkflow]) {
    for (let i = 0; i < 5; i++) {
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      const duration = 500 + Math.floor(Math.random() * 4500);
      const startedAt = new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000);
      
      const execution = await prisma.execution.create({
        data: {
          workflowId: workflow.id,
          status,
          startedAt,
          finishedAt: new Date(startedAt.getTime() + duration),
          duration,
          error: status === ExecutionStatus.FAILED ? 'Connection timeout after 3 retries' : null,
          inputData: { triggeredAt: startedAt.toISOString(), source: 'scheduled' },
          outputData: status === ExecutionStatus.SUCCESS ? {
            processed: true,
            aiResult: { category: 'Support', confidence: 0.94 },
            emailSent: { to: 'team@example.com', sentAt: startedAt.toISOString() },
          } : {},
        },
      });

      // Create logs for each execution
      const logEntries = [
        { level: 'info', message: `Workflow "${workflow.name}" started`, nodeType: null },
        { level: 'info', message: 'Trigger node activated', nodeType: NodeType.TRIGGER },
        { level: 'info', message: 'AI processing started', nodeType: NodeType.AI_PROCESS },
        { level: 'success', message: 'AI analysis complete: category=Support confidence=0.94', nodeType: NodeType.AI_PROCESS },
        ...(status === ExecutionStatus.SUCCESS
          ? [{ level: 'success', message: 'Workflow completed successfully', nodeType: null }]
          : [{ level: 'error', message: 'Connection timeout after 3 retries', nodeType: NodeType.EMAIL }]
        ),
      ];

      for (const log of logEntries) {
        await prisma.log.create({
          data: {
            executionId: execution.id,
            level: log.level,
            message: log.message,
            nodeType: log.nodeType as any,
            data: {},
            createdAt: new Date(startedAt.getTime() + Math.random() * duration),
          },
        });
      }
    }
  }

  console.log('✅ Executions and logs created');

  // Create integrations
  await prisma.integration.createMany({
    data: [
      { userId: demoUser.id, type: 'gmail', name: 'Gmail', status: IntegrationStatus.CONNECTED, config: { email: 'demo@gmail.com' } },
      { userId: demoUser.id, type: 'slack', name: 'Slack', status: IntegrationStatus.CONNECTED, config: { workspace: 'FlowPilot Demo' } },
      { userId: demoUser.id, type: 'telegram', name: 'Telegram', status: IntegrationStatus.CONNECTED, config: { botName: 'FlowPilotBot' } },
      { userId: demoUser.id, type: 'notion', name: 'Notion', status: IntegrationStatus.DISCONNECTED, config: {} },
      { userId: demoUser.id, type: 'hubspot', name: 'HubSpot', status: IntegrationStatus.DISCONNECTED, config: {} },
    ],
  });

  // Create API key
  await prisma.apiKey.create({
    data: {
      userId: demoUser.id,
      name: 'Production API Key',
      key: `fp_live_${Buffer.from(demoUser.id).toString('base64').slice(0, 32)}`,
      lastUsed: new Date(Date.now() - 1000 * 60 * 30),
    },
  });

  console.log('✅ Integrations and API keys created');
  console.log('\n🎉 Seeding complete!');
  console.log('\n📋 Demo credentials:');
  console.log('   Admin:  admin@flowpilot.ai / admin123');
  console.log('   User:   demo@flowpilot.ai / demo1234');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
