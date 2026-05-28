'use client';

import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { CheckCircle2, XCircle, Clock, Play, AlertCircle } from 'lucide-react';
import { executionApi } from '@/lib/api';
import { formatDate, formatDuration } from '@/lib/utils';

const statusConfig: Record<string, { icon: any; color: string; bg: string }> = {
  SUCCESS: { icon: CheckCircle2, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
  FAILED: { icon: XCircle, color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/20' },
  RUNNING: { icon: Play, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
  PENDING: { icon: Clock, color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20' },
  CANCELLED: { icon: AlertCircle, color: 'text-zinc-400', bg: 'bg-zinc-500/10 border-zinc-500/20' },
};

export default function ExecutionsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['executions'],
    queryFn: () => executionApi.list({ limit: 30 }) as any,
  });

  const executions = (data?.data || []) as any[];
  const successCount = executions.filter(e => e.status === 'SUCCESS').length;
  const failedCount = executions.filter(e => e.status === 'FAILED').length;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-semibold">Executions</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Complete history of workflow runs</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Runs', value: executions.length, color: 'text-foreground' },
          { label: 'Successful', value: successCount, color: 'text-emerald-400' },
          { label: 'Failed', value: failedCount, color: 'text-red-400' },
        ].map(stat => (
          <div key={stat.label} className="bg-card border border-border rounded-xl p-4">
            <p className="text-xs text-muted-foreground">{stat.label}</p>
            <p className={`text-2xl font-bold mt-1 tabular-nums ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="grid grid-cols-[120px_1fr_120px_100px_100px] gap-4 px-5 py-3 border-b border-border text-xs font-medium text-muted-foreground uppercase tracking-wider">
          <span>Status</span>
          <span>Workflow</span>
          <span>Started</span>
          <span>Duration</span>
          <span>Actions</span>
        </div>

        {isLoading ? (
          <div className="space-y-px">
            {Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-12 shimmer" />)}
          </div>
        ) : executions.length === 0 ? (
          <div className="py-16 text-center text-sm text-muted-foreground">
            No executions yet. Run a workflow to see results here.
          </div>
        ) : (
          <div className="divide-y divide-border">
            {executions.map((exec: any, i: number) => {
              const cfg = statusConfig[exec.status] || statusConfig.PENDING;
              const Icon = cfg.icon;
              return (
                <motion.div
                  key={exec.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.03 }}
                  className="grid grid-cols-[120px_1fr_120px_100px_100px] gap-4 px-5 py-3 hover:bg-muted/50 transition-colors items-center"
                >
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border w-fit ${cfg.bg} ${cfg.color}`}>
                    <Icon className="w-3 h-3" /> {exec.status}
                  </span>
                  <div>
                    <p className="text-sm font-medium truncate">{exec.workflow?.name || 'Unknown'}</p>
                    {exec.error && <p className="text-xs text-red-400 truncate">{exec.error}</p>}
                  </div>
                  <span className="text-xs text-muted-foreground">{formatDate(exec.startedAt)}</span>
                  <span className="text-xs text-muted-foreground tabular-nums">{exec.duration ? formatDuration(exec.duration) : '—'}</span>
                  <button className="text-xs text-blue-400 hover:text-blue-300 transition-colors">View logs →</button>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
