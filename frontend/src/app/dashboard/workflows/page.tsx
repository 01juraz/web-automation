'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Plus, Play, Pause, Trash2, Edit, Clock, CheckCircle2, XCircle, Workflow as WorkflowIcon } from 'lucide-react';
import { workflowApi, executionApi } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';
import Link from 'next/link';
import { useState } from 'react';

function WorkflowCard({ workflow, onDelete, onRun }: any) {
  const statusColors: Record<string, string> = {
    ACTIVE: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    INACTIVE: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20',
    DRAFT: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
      className="bg-card border border-border rounded-xl p-5 hover:border-blue-500/30 hover:shadow-lg hover:shadow-blue-500/5 transition-all group"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
            <WorkflowIcon className="w-4 h-4 text-blue-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold">{workflow.name}</h3>
            <p className="text-xs text-muted-foreground line-clamp-1">{workflow.description || 'No description'}</p>
          </div>
        </div>
        <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${statusColors[workflow.status]}`}>
          {workflow.status}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-border">
        <div>
          <p className="text-xs text-muted-foreground">Nodes</p>
          <p className="text-sm font-medium">{workflow.nodes?.length || 0}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Runs</p>
          <p className="text-sm font-medium">{workflow.runCount || 0}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Last run</p>
          <p className="text-xs font-medium text-muted-foreground">
            {workflow.lastRunAt ? formatDate(workflow.lastRunAt).split(',')[0] : 'Never'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 mt-4 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => onRun(workflow.id)}
          className="flex-1 flex items-center justify-center gap-1.5 py-1.5 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 rounded-lg text-xs font-medium transition-colors"
        >
          <Play className="w-3 h-3" /> Run
        </button>
        <Link
          href={`/dashboard/workflows/${workflow.id}`}
          className="flex-1 flex items-center justify-center gap-1.5 py-1.5 bg-muted hover:bg-muted/80 text-muted-foreground rounded-lg text-xs font-medium transition-colors"
        >
          <Edit className="w-3 h-3" /> Edit
        </Link>
        <button
          onClick={() => onDelete(workflow.id)}
          className="p-1.5 bg-destructive/10 hover:bg-destructive/20 text-destructive rounded-lg transition-colors"
        >
          <Trash2 className="w-3 h-3" />
        </button>
      </div>
    </motion.div>
  );
}

export default function WorkflowsPage() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<string>('all');

  const { data, isLoading } = useQuery({
    queryKey: ['workflows'],
    queryFn: () => workflowApi.list() as any,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => workflowApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workflows'] });
      toast.success('Workflow deleted');
    },
  });

  const runMutation = useMutation({
    mutationFn: (id: string) => executionApi.run(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['executions'] });
      toast.success('Workflow started successfully');
    },
    onError: () => toast.error('Failed to run workflow'),
  });

  const workflows = (data?.data || []) as any[];
  const filtered = filter === 'all' ? workflows : workflows.filter((w: any) => w.status === filter);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Workflows</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{workflows.length} automation workflows</p>
        </div>
        <Link
          href="/dashboard/workflows/new"
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
        >
          <Plus className="w-4 h-4" /> New Workflow
        </Link>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2">
        {['all', 'ACTIVE', 'DRAFT', 'INACTIVE'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors capitalize ${
              filter === f
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-accent hover:text-foreground'
            }`}
          >
            {f === 'all' ? 'All' : f.charAt(0) + f.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-48 bg-card border border-border rounded-xl shimmer" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <WorkflowIcon className="w-12 h-12 text-muted-foreground/30 mb-4" />
          <h3 className="text-sm font-semibold mb-1">No workflows yet</h3>
          <p className="text-xs text-muted-foreground mb-4">Create your first automation workflow</p>
          <Link
            href="/dashboard/workflows/new"
            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium"
          >
            <Plus className="w-4 h-4" /> Create Workflow
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-4">
          {filtered.map((wf: any) => (
            <WorkflowCard
              key={wf.id}
              workflow={wf}
              onDelete={(id: string) => deleteMutation.mutate(id)}
              onRun={(id: string) => runMutation.mutate(id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
