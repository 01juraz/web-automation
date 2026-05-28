'use client';

import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Workflow, Zap, Brain, TrendingUp, ArrowUpRight, Play, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { workflowApi, executionApi } from '@/lib/api';
import { formatDate, formatDuration } from '@/lib/utils';
import Link from 'next/link';

// Mock chart data
const activityData = Array.from({ length: 7 }, (_, i) => ({
  day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
  executions: Math.floor(Math.random() * 80) + 20,
  aiRequests: Math.floor(Math.random() * 50) + 10,
}));

const usageData = Array.from({ length: 30 }, (_, i) => ({
  date: `Dec ${i + 1}`,
  value: Math.floor(Math.random() * 150) + 30,
}));

function StatCard({ title, value, subtitle, icon: Icon, trend, color }: any) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card border border-border rounded-xl p-5 hover:border-border/80 transition-all hover:shadow-lg hover:shadow-black/5"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{title}</p>
          <p className="text-2xl font-bold mt-1.5 tabular-nums">{value}</p>
          {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
        </div>
        <div className={`p-2.5 rounded-lg ${color}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      {trend && (
        <div className="flex items-center gap-1 mt-3 text-xs text-emerald-500">
          <ArrowUpRight className="w-3 h-3" />
          <span>{trend} from last week</span>
        </div>
      )}
    </motion.div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    SUCCESS: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
    FAILED: 'bg-red-500/15 text-red-400 border-red-500/20',
    RUNNING: 'bg-blue-500/15 text-blue-400 border-blue-500/20',
    PENDING: 'bg-amber-500/15 text-amber-400 border-amber-500/20',
  };
  const icons: Record<string, any> = {
    SUCCESS: CheckCircle2,
    FAILED: XCircle,
    RUNNING: Clock,
    PENDING: Clock,
  };
  const Icon = icons[status] || Clock;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${styles[status] || 'bg-muted text-muted-foreground border-border'}`}>
      <Icon className="w-2.5 h-2.5" />
      {status}
    </span>
  );
}

export default function DashboardPage() {
  const { data: statsData } = useQuery({
    queryKey: ['workflow-stats'],
    queryFn: () => workflowApi.stats() as any,
  });

  const { data: workflowsData } = useQuery({
    queryKey: ['workflows'],
    queryFn: () => workflowApi.list({ limit: 5 }) as any,
  });

  const { data: executionsData } = useQuery({
    queryKey: ['executions'],
    queryFn: () => executionApi.list({ limit: 8 }) as any,
  });

  const stats = statsData?.data;
  const workflows = workflowsData?.data || [];
  const executions = executionsData?.data || [];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Welcome back. Here's what's happening.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard
          title="Active Automations"
          value={stats?.activeWorkflows ?? '—'}
          subtitle={`${stats?.totalWorkflows ?? 0} total workflows`}
          icon={Workflow}
          trend="+2 new"
          color="bg-blue-500/10 text-blue-400"
        />
        <StatCard
          title="Tasks Processed"
          value={stats?.totalExecutions?.toLocaleString() ?? '—'}
          subtitle="All time executions"
          icon={Zap}
          trend="+18%"
          color="bg-violet-500/10 text-violet-400"
        />
        <StatCard
          title="AI Requests"
          value={stats ? Math.floor((stats.totalExecutions || 0) * 0.7).toLocaleString() : '—'}
          subtitle="Powered by AI models"
          icon={Brain}
          trend="+24%"
          color="bg-cyan-500/10 text-cyan-400"
        />
        <StatCard
          title="Success Rate"
          value={stats ? `${stats.successRate}%` : '—'}
          subtitle="Workflow reliability"
          icon={TrendingUp}
          trend="+3.2%"
          color="bg-emerald-500/10 text-emerald-400"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-3 gap-4">
        {/* Activity Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="col-span-2 bg-card border border-border rounded-xl p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold">Activity Overview</h3>
              <p className="text-xs text-muted-foreground">Executions & AI requests this week</p>
            </div>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-blue-500" />Executions</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-violet-500" />AI Requests</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={activityData}>
              <defs>
                <linearGradient id="execGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="aiGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  background: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
              />
              <Area type="monotone" dataKey="executions" stroke="#3b82f6" strokeWidth={2} fill="url(#execGrad)" />
              <Area type="monotone" dataKey="aiRequests" stroke="#8b5cf6" strokeWidth={2} fill="url(#aiGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Workflow Usage */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="bg-card border border-border rounded-xl p-5"
        >
          <div className="mb-4">
            <h3 className="text-sm font-semibold">Top Workflows</h3>
            <p className="text-xs text-muted-foreground">By execution count</p>
          </div>
          <div className="space-y-3">
            {(workflows as any[]).slice(0, 4).map((wf: any, i: number) => (
              <div key={wf.id || i} className="flex items-center gap-3">
                <div className="w-5 h-5 rounded bg-muted flex items-center justify-center text-xs font-medium text-muted-foreground">
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate">{wf.name}</p>
                  <div className="w-full bg-muted rounded-full h-1 mt-1">
                    <div
                      className="bg-blue-500 h-1 rounded-full"
                      style={{ width: `${Math.max(10, 100 - i * 25)}%` }}
                    />
                  </div>
                </div>
                <span className="text-xs text-muted-foreground tabular-nums">{wf.runCount || 0}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Recent executions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-card border border-border rounded-xl"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div>
            <h3 className="text-sm font-semibold">Recent Executions</h3>
            <p className="text-xs text-muted-foreground">Latest workflow runs</p>
          </div>
          <Link href="/dashboard/executions" className="text-xs text-blue-500 hover:text-blue-400 transition-colors">
            View all →
          </Link>
        </div>
        <div className="divide-y divide-border">
          {(executions as any[]).slice(0, 6).map((exec: any) => (
            <div key={exec.id} className="flex items-center gap-4 px-5 py-3 hover:bg-muted/50 transition-colors">
              <StatusBadge status={exec.status} />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium truncate">{exec.workflow?.name || 'Unknown workflow'}</p>
                <p className="text-xs text-muted-foreground">{formatDate(exec.startedAt)}</p>
              </div>
              {exec.duration && (
                <span className="text-xs text-muted-foreground tabular-nums">{formatDuration(exec.duration)}</span>
              )}
            </div>
          ))}
          {executions.length === 0 && (
            <div className="px-5 py-10 text-center text-sm text-muted-foreground">
              No executions yet. Run a workflow to see results here.
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
