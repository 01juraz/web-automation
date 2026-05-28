'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { CheckCircle2, XCircle, Link2, Unlink, ExternalLink } from 'lucide-react';
import { integrationApi } from '@/lib/api';
import toast from 'react-hot-toast';

const integrationIcons: Record<string, string> = {
  gmail: '📧',
  slack: '💬',
  telegram: '✈️',
  notion: '📝',
  hubspot: '🎯',
  airtable: '📊',
  stripe: '💳',
  github: '🐙',
};

const categoryColors: Record<string, string> = {
  Email: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  Communication: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
  Productivity: 'bg-violet-500/10 text-violet-400 border-violet-500/20',
  CRM: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
  Database: 'bg-green-500/10 text-green-400 border-green-500/20',
  Payments: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  Development: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
};

export default function IntegrationsPage() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['integrations'],
    queryFn: () => integrationApi.list() as any,
  });

  const connectMutation = useMutation({
    mutationFn: (type: string) => integrationApi.connect(type),
    onSuccess: (_, type) => {
      queryClient.invalidateQueries({ queryKey: ['integrations'] });
      toast.success(`Connected to ${type}`);
    },
    onError: () => toast.error('Failed to connect integration'),
  });

  const disconnectMutation = useMutation({
    mutationFn: (type: string) => integrationApi.disconnect(type),
    onSuccess: (_, type) => {
      queryClient.invalidateQueries({ queryKey: ['integrations'] });
      toast.success(`Disconnected ${type}`);
    },
  });

  const integrations = (data?.data || []) as any[];
  const connected = integrations.filter(i => i.status === 'CONNECTED');

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-semibold">Integrations</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Connect your apps and services. {connected.length} of {integrations.length} connected.
        </p>
      </div>

      {/* Connected summary */}
      {connected.length > 0 && (
        <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span className="text-sm font-medium text-emerald-400">{connected.length} Active Connections</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {connected.map(i => (
              <span key={i.type} className="text-xs bg-emerald-500/10 text-emerald-300 px-2 py-1 rounded-full border border-emerald-500/20">
                {integrationIcons[i.type]} {i.name}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Integrations grid */}
      {isLoading ? (
        <div className="grid grid-cols-3 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-40 bg-card border border-border rounded-xl shimmer" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-4">
          {integrations.map((integration, i) => (
            <motion.div
              key={integration.type}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`bg-card border rounded-xl p-5 transition-all ${
                integration.status === 'CONNECTED'
                  ? 'border-emerald-500/30 hover:border-emerald-500/50'
                  : 'border-border hover:border-border/60'
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{integrationIcons[integration.type]}</span>
                  <div>
                    <h3 className="text-sm font-semibold">{integration.name}</h3>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded border font-medium ${categoryColors[integration.category] || 'bg-muted text-muted-foreground border-border'}`}>
                      {integration.category}
                    </span>
                  </div>
                </div>
                <div className={`flex items-center gap-1 ${integration.status === 'CONNECTED' ? 'text-emerald-400' : 'text-muted-foreground/40'}`}>
                  {integration.status === 'CONNECTED'
                    ? <CheckCircle2 className="w-4 h-4" />
                    : <XCircle className="w-4 h-4" />
                  }
                </div>
              </div>

              <p className="text-xs text-muted-foreground mb-4">{integration.description}</p>

              {integration.status === 'CONNECTED' ? (
                <button
                  onClick={() => disconnectMutation.mutate(integration.type)}
                  disabled={disconnectMutation.isPending}
                  className="w-full flex items-center justify-center gap-2 py-2 bg-destructive/10 hover:bg-destructive/20 text-destructive rounded-lg text-xs font-medium transition-colors"
                >
                  <Unlink className="w-3 h-3" /> Disconnect
                </button>
              ) : (
                <button
                  onClick={() => connectMutation.mutate(integration.type)}
                  disabled={connectMutation.isPending}
                  className="w-full flex items-center justify-center gap-2 py-2 bg-primary/10 hover:bg-primary/20 text-primary rounded-lg text-xs font-medium transition-colors"
                >
                  <Link2 className="w-3 h-3" /> Connect
                </button>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
