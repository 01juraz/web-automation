'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import ReactFlow, {
  Background,
  BackgroundVariant,
  Connection,
  Controls,
  Edge,
  Handle,
  MiniMap,
  Node,
  NodeTypes,
  Position,
  addEdge,
  useEdgesState,
  useNodesState,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { motion } from 'framer-motion';
import { ArrowLeft, Brain, Clock, Database, GitBranch, Mail, Save, Send, Webhook, Zap } from 'lucide-react';
import { useMutation, useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { workflowApi } from '@/lib/api';

const NODE_TYPES_CONFIG = [
  { type: 'TRIGGER', label: 'Trigger', icon: Zap, color: 'amber', description: 'Start the workflow' },
  { type: 'AI_PROCESS', label: 'AI Process', icon: Brain, color: 'violet', description: 'AI analysis & generation' },
  { type: 'EMAIL', label: 'Email', icon: Mail, color: 'blue', description: 'Send email notification' },
  { type: 'TELEGRAM', label: 'Telegram', icon: Send, color: 'cyan', description: 'Send Telegram message' },
  { type: 'CONDITION', label: 'Condition', icon: GitBranch, color: 'orange', description: 'Conditional branching' },
  { type: 'DELAY', label: 'Delay', icon: Clock, color: 'slate', description: 'Wait for duration' },
  { type: 'DATABASE', label: 'Database', icon: Database, color: 'green', description: 'Read/write database' },
  { type: 'WEBHOOK', label: 'Webhook', icon: Webhook, color: 'pink', description: 'HTTP webhook call' },
];

const colorMap: Record<string, string> = {
  amber: 'border-amber-500/40 bg-amber-500/10 text-amber-400',
  violet: 'border-violet-500/40 bg-violet-500/10 text-violet-400',
  blue: 'border-blue-500/40 bg-blue-500/10 text-blue-400',
  cyan: 'border-cyan-500/40 bg-cyan-500/10 text-cyan-400',
  orange: 'border-orange-500/40 bg-orange-500/10 text-orange-400',
  slate: 'border-slate-500/40 bg-slate-500/10 text-slate-400',
  green: 'border-green-500/40 bg-green-500/10 text-green-400',
  pink: 'border-pink-500/40 bg-pink-500/10 text-pink-400',
};

function CustomNode({ data }: { data: any }) {
  const nodeConfig = NODE_TYPES_CONFIG.find(n => n.type === data.type);
  const Icon = nodeConfig?.icon || Zap;
  const colorClass = colorMap[nodeConfig?.color || 'slate'] || colorMap.slate;

  return (
    <div className={`min-w-[160px] border rounded-xl p-3 shadow-lg ${colorClass} cursor-pointer`}>
      <Handle type="target" position={Position.Left} />
      <div className="flex items-center gap-2">
        <Icon className="w-4 h-4 flex-shrink-0" />
        <span className="text-sm font-medium text-foreground">{data.label}</span>
      </div>
      {data.description && (
        <p className="text-xs text-muted-foreground mt-1 ml-6">{data.description}</p>
      )}
      <Handle type="source" position={Position.Right} />
    </div>
  );
}

const nodeTypes: NodeTypes = { custom: CustomNode };

function buildEdgesFromNodes(nodes: Array<{ id: string; nextNodes: string[] }>): Edge[] {
  const edges: Edge[] = [];
  for (const n of nodes) {
    for (const targetId of n.nextNodes || []) {
      edges.push({
        id: `e_${n.id}_${targetId}`,
        source: n.id,
        target: targetId,
        animated: true,
        style: { stroke: '#3b82f6' },
      });
    }
  }
  return edges;
}

export default function WorkflowEditPage() {
  const params = useParams<{ id: string }>();
  const workflowId = params?.id;
  const router = useRouter();

  const [workflowName, setWorkflowName] = useState('Workflow');
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['workflow', workflowId],
    queryFn: () => workflowApi.get(String(workflowId)) as any,
    enabled: Boolean(workflowId),
  });

  const workflow = data?.data;

  const initialGraph = useMemo(() => {
    const apiNodes = (workflow?.nodes || []) as any[];
    const rfNodes: Node[] = apiNodes.map((n: any) => ({
      id: n.id,
      type: 'custom',
      position: { x: n.positionX ?? 100, y: n.positionY ?? 200 },
      data: {
        type: n.type,
        label: n.label,
        description: NODE_TYPES_CONFIG.find(t => t.type === n.type)?.description,
        config: n.config || {},
      },
    }));
    const rfEdges = buildEdgesFromNodes(apiNodes);
    return { rfNodes, rfEdges };
  }, [workflow?.nodes]);

  const [nodes, setNodes, onNodesChange] = useNodesState<Node[]>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge[]>([]);

  useEffect(() => {
    if (!workflow) return;
    setWorkflowName(workflow.name || 'Workflow');
    setNodes(initialGraph.rfNodes);
    setEdges(initialGraph.rfEdges);
  }, [workflow, initialGraph.rfNodes, initialGraph.rfEdges, setEdges, setNodes]);

  const onConnect = useCallback(
    (params: Connection) =>
      setEdges(eds => addEdge({ ...params, animated: true, style: { stroke: '#3b82f6' } }, eds)),
    [setEdges]
  );

  const onNodeClick = useCallback((_: any, node: Node) => {
    setSelectedNode(node);
  }, []);

  const addNode = (type: string) => {
    const config = NODE_TYPES_CONFIG.find(n => n.type === type);
    const newNode: Node = {
      id: `node_${Date.now()}`,
      type: 'custom',
      position: { x: 100 + nodes.length * 200, y: 200 },
      data: {
        type,
        label: config?.label || type,
        description: config?.description,
        config: {},
      },
    };
    setNodes(nds => [...nds, newNode]);
  };

  const saveMutation = useMutation({
    mutationFn: () =>
      workflowApi.update(String(workflowId), {
        name: workflowName,
        nodes: nodes.map(n => ({
          id: n.id,
          type: n.data.type,
          label: n.data.label,
          positionX: n.position.x,
          positionY: n.position.y,
          config: n.data.config || {},
          nextNodes: edges.filter(e => e.source === n.id).map(e => e.target),
        })),
      }),
    onSuccess: () => {
      toast.success('Workflow updated!');
      router.push('/dashboard/workflows');
    },
    onError: () => toast.error('Failed to update workflow'),
  });

  if (isLoading) {
    return (
      <div className="p-6 text-sm text-muted-foreground">Loading workflow...</div>
    );
  }

  if (!workflow) {
    return (
      <div className="p-6 text-sm text-muted-foreground">
        Workflow not found.
      </div>
    );
  }

  return (
    <div className="flex h-full">
      {/* Sidebar - Node palette */}
      <div className="w-56 border-r border-border bg-card/50 flex flex-col">
        <div className="p-4 border-b border-border">
          <Link href="/dashboard/workflows" className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition-colors mb-3">
            <ArrowLeft className="w-3 h-3" /> Back to Workflows
          </Link>
          <input
            value={workflowName}
            onChange={e => setWorkflowName(e.target.value)}
            className="w-full text-sm font-semibold bg-transparent border-none outline-none focus:bg-muted/50 rounded px-1 -ml-1"
          />
        </div>

        <div className="p-3 flex-1 overflow-y-auto">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3 px-1">Nodes</p>
          <div className="space-y-1.5">
            {NODE_TYPES_CONFIG.map(nodeConfig => {
              const Icon = nodeConfig.icon;
              const colorClass = colorMap[nodeConfig.color];
              return (
                <motion.button
                  key={nodeConfig.type}
                  whileHover={{ x: 2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => addNode(nodeConfig.type)}
                  className={`w-full flex items-center gap-2.5 p-2.5 rounded-lg border text-left transition-all hover:opacity-90 ${colorClass}`}
                >
                  <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-medium text-foreground">{nodeConfig.label}</p>
                    <p className="text-[10px] text-muted-foreground leading-tight">{nodeConfig.description}</p>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="p-3 border-t border-border space-y-2">
          <button
            onClick={() => saveMutation.mutate()}
            disabled={saveMutation.isPending}
            className="w-full flex items-center justify-center gap-2 py-2 bg-primary text-primary-foreground rounded-lg text-xs font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            {saveMutation.isPending ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      {/* Canvas */}
      <div className="flex-1 relative">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={onNodeClick}
          nodeTypes={nodeTypes}
          fitView
          className="bg-background"
        >
          <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="hsl(var(--border))" />
          <Controls className="!bottom-4 !left-4" />
          <MiniMap
            nodeColor={() => '#3b82f6'}
            maskColor="hsl(var(--background) / 0.8)"
            className="!bottom-4 !right-4 !bg-card !border !border-border"
          />
        </ReactFlow>
      </div>

      {/* Node config panel */}
      {selectedNode && (
        <motion.div
          initial={{ x: 20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="w-64 border-l border-border bg-card/50 p-4"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold">Node Settings</h3>
            <button onClick={() => setSelectedNode(null)} className="text-muted-foreground hover:text-foreground text-xs">×</button>
          </div>
          <div className="space-y-3">
            <div>
              <label className="text-xs text-muted-foreground">Label</label>
              <input
                value={selectedNode.data.label}
                onChange={(e) => {
                  const v = e.target.value;
                  setNodes(ns => ns.map(n => n.id === selectedNode.id ? ({ ...n, data: { ...n.data, label: v } }) : n));
                  setSelectedNode(sn => sn ? ({ ...sn, data: { ...sn.data, label: v } }) : sn);
                }}
                className="w-full mt-1 text-xs bg-muted rounded-md px-3 py-2 border border-border focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Type</label>
              <div className="mt-1 text-xs bg-muted rounded-md px-3 py-2 text-muted-foreground">
                {selectedNode.data.type}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}

