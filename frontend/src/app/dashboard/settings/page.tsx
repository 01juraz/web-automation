'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Key, Bell, Palette, Building2, Plus, Eye, EyeOff, Copy, Check } from 'lucide-react';
import { useAuthStore } from '@/stores/auth.store';
import toast from 'react-hot-toast';

const tabs = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'api-keys', label: 'API Keys', icon: Key },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'workspace', label: 'Workspace', icon: Building2 },
];

const mockApiKeys = [
  { id: '1', name: 'Production API Key', key: 'fp_live_abc123xyz456def789', lastUsed: '2 hours ago', created: 'Dec 1, 2024' },
  { id: '2', name: 'Development Key', key: 'fp_dev_xyz789abc123def456', lastUsed: 'Yesterday', created: 'Nov 15, 2024' },
];

export default function SettingsPage() {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState('profile');
  const [showKeys, setShowKeys] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState('');

  const copyKey = (key: string, id: string) => {
    navigator.clipboard.writeText(key);
    setCopied(id);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopied(''), 2000);
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-semibold">Settings</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Manage your account and workspace preferences</p>
      </div>

      <div className="flex gap-6">
        {/* Sidebar tabs */}
        <div className="w-44 space-y-0.5 flex-shrink-0">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors text-left ${
                activeTab === tab.id
                  ? 'bg-primary text-primary-foreground font-medium'
                  : 'text-muted-foreground hover:text-foreground hover:bg-accent'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex-1 bg-card border border-border rounded-xl p-6"
        >
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <h2 className="text-base font-semibold">Profile Settings</h2>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-400 to-violet-500 flex items-center justify-center text-white text-xl font-bold">
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                <button className="px-3 py-1.5 text-xs bg-muted rounded-lg hover:bg-accent transition-colors">
                  Change avatar
                </button>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-muted-foreground">Full name</label>
                  <input defaultValue={user?.name} className="w-full mt-1.5 px-3 py-2 bg-muted rounded-lg text-sm border border-border focus:outline-none focus:ring-1 focus:ring-primary" />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground">Email</label>
                  <input defaultValue={user?.email} className="w-full mt-1.5 px-3 py-2 bg-muted rounded-lg text-sm border border-border focus:outline-none focus:ring-1 focus:ring-primary" />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground">Role</label>
                  <div className="mt-1.5 px-3 py-2 bg-muted/50 rounded-lg text-sm text-muted-foreground border border-border capitalize">
                    {user?.role?.toLowerCase()}
                  </div>
                </div>
              </div>
              <button
                onClick={() => toast.success('Profile updated')}
                className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:opacity-90 transition-opacity"
              >
                Save changes
              </button>
            </div>
          )}

          {activeTab === 'api-keys' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold">API Keys</h2>
                <button
                  onClick={() => toast.success('New API key created')}
                  className="flex items-center gap-2 px-3 py-1.5 bg-primary text-primary-foreground rounded-lg text-xs font-medium hover:opacity-90"
                >
                  <Plus className="w-3.5 h-3.5" /> New Key
                </button>
              </div>
              <p className="text-xs text-muted-foreground">Use API keys to authenticate requests to the FlowPilot API.</p>
              <div className="space-y-3">
                {mockApiKeys.map(apiKey => (
                  <div key={apiKey.id} className="bg-muted/50 border border-border rounded-xl p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">{apiKey.name}</span>
                      <span className="text-xs text-muted-foreground">Last used {apiKey.lastUsed}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 text-xs font-mono bg-background border border-border rounded px-3 py-1.5 text-muted-foreground truncate">
                        {showKeys[apiKey.id] ? apiKey.key : apiKey.key.replace(/(?<=.{8}).(?=.{4})/g, '•')}
                      </code>
                      <button onClick={() => setShowKeys(s => ({ ...s, [apiKey.id]: !s[apiKey.id] }))} className="p-1.5 text-muted-foreground hover:text-foreground">
                        {showKeys[apiKey.id] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                      <button onClick={() => copyKey(apiKey.key, apiKey.id)} className="p-1.5 text-muted-foreground hover:text-foreground">
                        {copied === apiKey.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">Created {apiKey.created}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <h2 className="text-base font-semibold">Notification Preferences</h2>
              {[
                { label: 'Workflow execution failures', desc: 'Get notified when a workflow fails' },
                { label: 'Execution success', desc: 'Get notified on successful runs' },
                { label: 'Daily summary', desc: 'Receive a daily digest of activity' },
                { label: 'Security alerts', desc: 'Important account security notifications' },
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between py-3 border-b border-border last:border-0">
                  <div>
                    <p className="text-sm font-medium">{item.label}</p>
                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                  </div>
                  <div className="w-10 h-5 bg-blue-500 rounded-full relative cursor-pointer">
                    <div className="absolute right-0.5 top-0.5 w-4 h-4 bg-white rounded-full shadow" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'appearance' && (
            <div className="space-y-6">
              <h2 className="text-base font-semibold">Appearance</h2>
              <div>
                <label className="text-sm font-medium mb-3 block">Theme</label>
                <div className="flex gap-3">
                  {['Light', 'Dark', 'System'].map(theme => (
                    <button
                      key={theme}
                      className={`px-4 py-2.5 rounded-lg border text-sm font-medium transition-colors ${
                        theme === 'Dark'
                          ? 'border-primary bg-primary/10 text-primary'
                          : 'border-border text-muted-foreground hover:border-primary/50'
                      }`}
                    >
                      {theme}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'workspace' && (
            <div className="space-y-6">
              <h2 className="text-base font-semibold">Workspace Settings</h2>
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-muted-foreground">Workspace name</label>
                  <input defaultValue="My Workspace" className="w-full mt-1.5 px-3 py-2 bg-muted rounded-lg text-sm border border-border focus:outline-none focus:ring-1 focus:ring-primary" />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground">OpenAI API Key</label>
                  <input type="password" placeholder="sk-..." className="w-full mt-1.5 px-3 py-2 bg-muted rounded-lg text-sm border border-border focus:outline-none focus:ring-1 focus:ring-primary font-mono" />
                  <p className="text-xs text-muted-foreground mt-1">Used for real AI processing. Leave empty to use mock mode.</p>
                </div>
              </div>
              <button onClick={() => toast.success('Workspace settings saved')} className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:opacity-90">
                Save changes
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
