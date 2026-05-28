'use client';

import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { Filter, RefreshCw, CheckCircle2, XCircle, Info, AlertTriangle } from 'lucide-react';
import { logsApi } from '@/lib/api';
import { formatDate } from '@/lib/utils';

const levelConfig: Record<string, { icon: any; color: string; bg: string }> = {
  info: { icon: Info, color: 'text-blue-400', bg: 'bg-blue-500/10' },
  success: { icon: CheckCircle2, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  error: { icon: XCircle, color: 'text-red-400', bg: 'bg-red-500/10' },
  warn: { icon: AlertTriangle, color: 'text-amber-400', bg: 'bg-amber-500/10' },
};

export default function LogsPage() {
  const [level, setLevel] = useState<string>('');
  const [autoRefresh, setAutoRefresh] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['logs', level],
    queryFn: () => logsApi.list({ level: level || undefined, limit: 50 }) as any,
    refetchInterval: autoRefresh ? 5000 : false,
  });

  const logs = (data?.data || []) as any[];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Execution Logs</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Real-time workflow execution history</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              autoRefresh
                ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                : 'bg-muted text-muted-foreground hover:bg-accent'
            }`}
          >
            <RefreshCw className={`w-3 h-3 ${autoRefresh ? 'animate-spin' : ''}`} />
            {autoRefresh ? 'Live' : 'Auto-refresh'}
          </button>
          <button
            onClick={() => refetch()}
            className="p-1.5 bg-muted hover:bg-accent rounded-lg text-muted-foreground transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2">
        <Filter className="w-3.5 h-3.5 text-muted-foreground" />
        {['', 'info', 'success', 'error', 'warn'].map(l => (
          <button
            key={l}
            onClick={() => setLevel(l)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors capitalize ${
              level === l
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:bg-accent hover:text-foreground'
            }`}
          >
            {l || 'All Levels'}
          </button>
        ))}
      </div>

      {/* Log table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="grid grid-cols-[80px_140px_1fr_140px_120px] gap-4 px-4 py-2.5 border-b border-border text-xs font-medium text-muted-foreground uppercase tracking-wider">
          <span>Level</span>
          <span>Workflow</span>
          <span>Message</span>
          <span>Node</span>
          <span>Time</span>
        </div>

        {isLoading ? (
          <div className="space-y-px">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="h-10 shimmer" />
            ))}
          </div>
        ) : logs.length === 0 ? (
          <div className="py-16 text-center text-sm text-muted-foreground">
            No logs found. Run a workflow to see execution logs here.
          </div>
        ) : (
          <div className="divide-y divide-border">
            {logs.map((log: any, i: number) => {
              const config = levelConfig[log.level] || levelConfig.info;
              const Icon = config.icon;
              return (
                <motion.div
                  key={log.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.02 }}
                  className="grid grid-cols-[80px_140px_1fr_140px_120px] gap-4 px-4 py-2.5 hover:bg-muted/50 transition-colors items-center"
                >
                  <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.color} w-fit`}>
                    <Icon className="w-2.5 h-2.5" />
                    {log.level}
                  </div>
                  <span className="text-xs truncate">{log.execution?.workflow?.name || '—'}</span>
                  <span className="text-xs text-muted-foreground font-mono truncate">{log.message}</span>
                  <span className="text-xs text-muted-foreground truncate">{log.nodeType || '—'}</span>
                  <span className="text-xs text-muted-foreground tabular-nums">{formatDate(log.createdAt)}</span>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
