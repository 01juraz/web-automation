'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Zap, Brain, Plug2, BarChart3, ArrowRight, Check, ChevronRight, Workflow, Shield, Clock } from 'lucide-react';

const features = [
  { icon: Workflow, title: 'Visual Workflow Builder', desc: 'Drag-and-drop nodes to build complex automations without writing code. Connect any service in minutes.' },
  { icon: Brain, title: 'AI-Powered Processing', desc: 'Built-in AI for classification, summarization, reply generation and data extraction from any content.' },
  { icon: Plug2, title: '50+ Integrations', desc: 'Connect Gmail, Slack, Telegram, HubSpot, Notion and dozens more out of the box.' },
  { icon: BarChart3, title: 'Real-time Monitoring', desc: 'Live execution logs, error tracking and performance metrics for every workflow run.' },
  { icon: Shield, title: 'Enterprise Security', desc: 'JWT authentication, role-based access, encrypted API keys and audit logs.' },
  { icon: Clock, title: 'Scheduled & Triggered', desc: 'Run workflows on a schedule, on webhooks, or triggered by external events.' },
];

const testimonials = [
  { name: 'Sarah Chen', role: 'Head of Operations, Acme Corp', text: 'FlowPilot reduced our manual processing time by 78%. The AI classification alone saves us 20 hours per week.' },
  { name: 'Marcus Johnson', role: 'CTO, TechVentures', text: 'We replaced three separate tools with FlowPilot. The workflow builder is intuitive and the AI features are genuinely useful.' },
  { name: 'Priya Sharma', role: 'Product Manager, ScaleUp', text: "Setup was incredibly fast. Had our first automation running in under 10 minutes. The mock mode is perfect for testing." },
];

const pricing = [
  { name: 'Starter', price: '$0', period: 'forever', features: ['5 workflows', '1,000 executions/mo', 'Basic integrations', 'Community support'], cta: 'Get started', highlight: false },
  { name: 'Pro', price: '$49', period: '/month', features: ['Unlimited workflows', '50,000 executions/mo', 'All integrations', 'AI processing', 'Priority support', 'Custom webhooks'], cta: 'Start free trial', highlight: true },
  { name: 'Enterprise', price: 'Custom', period: '', features: ['Unlimited everything', 'SSO & SAML', 'SLA guarantee', 'Dedicated support', 'Custom integrations', 'On-premise option'], cta: 'Contact sales', highlight: false },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-[#0a0a0f]/80 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center">
              <Zap className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-bold text-sm">FlowPilot AI</span>
          </Link>
          <div className="flex items-center gap-6 text-sm text-white/60">
            {['Features', 'Integrations', 'Pricing', 'Docs'].map(item => (
              <a key={item} href={`#${item.toLowerCase()}`} className="hover:text-white transition-colors">{item}</a>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <Link href="/auth/login" className="text-sm text-white/60 hover:text-white transition-colors">Sign in</Link>
            <Link href="/auth/register" className="text-sm px-4 py-1.5 bg-white text-black rounded-lg font-medium hover:bg-white/90 transition-colors">
              Get started →
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-radial from-blue-500/10 via-transparent to-transparent" />
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-blue-600/20 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-40 left-1/4 w-[300px] h-[200px] bg-violet-600/15 rounded-full blur-[80px] pointer-events-none" />

        <div className="max-w-4xl mx-auto text-center relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 bg-white/5 text-xs text-white/60 mb-6"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Now with GPT-4o powered AI processing
            <ChevronRight className="w-3 h-3" />
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-6xl font-bold leading-tight tracking-tight"
          >
            Automate anything with{' '}
            <span className="bg-gradient-to-r from-blue-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent">
              AI-powered
            </span>{' '}
            workflows
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-lg text-white/50 mt-6 max-w-2xl mx-auto leading-relaxed"
          >
            Build intelligent automations that understand your business. Connect your apps, define your logic, and let AI handle the complexity.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex items-center justify-center gap-4 mt-8"
          >
            <Link
              href="/auth/register"
              className="flex items-center gap-2 px-6 py-3 bg-white text-black rounded-xl font-semibold text-sm hover:bg-white/90 transition-all hover:scale-105"
            >
              Start for free <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/auth/login"
              className="flex items-center gap-2 px-6 py-3 bg-white/5 border border-white/10 rounded-xl text-sm font-medium hover:bg-white/10 transition-all"
            >
              View demo →
            </Link>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-xs text-white/30 mt-4"
          >
            No credit card required · Free forever plan · Deploy in 5 minutes
          </motion.p>
        </div>

        {/* Workflow preview mockup */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          className="max-w-4xl mx-auto mt-16 relative"
        >
          <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl overflow-hidden shadow-2xl shadow-black/50">
            {/* Fake browser chrome */}
            <div className="h-9 border-b border-white/10 flex items-center px-4 gap-2">
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-red-500/60" />
                <div className="w-2.5 h-2.5 rounded-full bg-amber-500/60" />
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/60" />
              </div>
              <div className="flex-1 flex justify-center">
                <div className="px-4 py-1 bg-white/5 rounded text-xs text-white/30 w-48 text-center">app.flowpilot.ai</div>
              </div>
            </div>
            {/* Dashboard preview */}
            <div className="h-64 bg-[#0d0d17] flex">
              <div className="w-40 border-r border-white/5 p-3 space-y-1">
                {['Dashboard', 'Workflows', 'Executions', 'Integrations', 'Logs'].map((item, i) => (
                  <div key={item} className={`px-3 py-1.5 rounded text-xs ${i === 1 ? 'bg-blue-500/20 text-blue-400' : 'text-white/30'}`}>{item}</div>
                ))}
              </div>
              <div className="flex-1 p-4 space-y-3">
                <div className="grid grid-cols-4 gap-2">
                  {[['Active', '8'], ['Processed', '12.4k'], ['AI Calls', '8.7k'], ['Success', '97.2%']].map(([label, val]) => (
                    <div key={label} className="bg-white/5 rounded-lg p-2.5 border border-white/5">
                      <div className="text-[10px] text-white/40">{label}</div>
                      <div className="text-sm font-bold mt-0.5 text-blue-300">{val}</div>
                    </div>
                  ))}
                </div>
                <div className="bg-white/5 rounded-lg p-3 border border-white/5">
                  <div className="text-[10px] text-white/40 mb-2">Activity</div>
                  <div className="flex items-end gap-1 h-12">
                    {[40, 65, 45, 80, 55, 90, 70, 85, 60, 95, 75, 88].map((h, i) => (
                      <div key={i} className="flex-1 bg-blue-500/30 rounded-sm" style={{ height: `${h}%` }} />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
          {/* Glow under */}
          <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-3/4 h-16 bg-blue-500/20 rounded-full blur-2xl" />
        </motion.div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-xs font-medium text-blue-400 uppercase tracking-widest mb-3">Features</p>
            <h2 className="text-3xl font-bold">Everything you need to automate</h2>
            <p className="text-white/40 mt-3 max-w-xl mx-auto">A complete platform for building, running and monitoring intelligent business automations.</p>
          </div>
          <div className="grid grid-cols-3 gap-5">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="bg-white/3 border border-white/8 rounded-2xl p-6 hover:border-blue-500/30 transition-all hover:bg-white/5"
              >
                <div className="w-9 h-9 rounded-xl bg-blue-500/15 border border-blue-500/20 flex items-center justify-center mb-4">
                  <f.icon className="w-4 h-4 text-blue-400" />
                </div>
                <h3 className="font-semibold mb-2">{f.title}</h3>
                <p className="text-sm text-white/40 leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Integrations */}
      <section id="integrations" className="py-24 px-6 border-t border-white/5">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-xs font-medium text-violet-400 uppercase tracking-widest mb-3">Integrations</p>
          <h2 className="text-3xl font-bold mb-4">Connect your entire stack</h2>
          <p className="text-white/40 mb-12">Native integrations with the tools your team already uses.</p>
          <div className="flex flex-wrap justify-center gap-3">
            {['Gmail 📧', 'Slack 💬', 'Telegram ✈️', 'Notion 📝', 'HubSpot 🎯', 'Airtable 📊', 'Stripe 💳', 'GitHub 🐙', 'Zapier ⚡', 'Webhook 🔗'].map(integration => (
              <div key={integration} className="px-4 py-2 bg-white/5 border border-white/10 rounded-full text-sm text-white/60 hover:border-white/30 hover:text-white transition-all cursor-pointer">
                {integration}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold">Trusted by operations teams</h2>
          </div>
          <div className="grid grid-cols-3 gap-5">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-white/3 border border-white/8 rounded-2xl p-6"
              >
                <p className="text-sm text-white/60 leading-relaxed mb-4">"{t.text}"</p>
                <div>
                  <p className="text-sm font-medium">{t.name}</p>
                  <p className="text-xs text-white/40">{t.role}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24 px-6 border-t border-white/5">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-xs font-medium text-cyan-400 uppercase tracking-widest mb-3">Pricing</p>
            <h2 className="text-3xl font-bold">Simple, transparent pricing</h2>
          </div>
          <div className="grid grid-cols-3 gap-5">
            {pricing.map((plan, i) => (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={`relative rounded-2xl p-6 border ${
                  plan.highlight
                    ? 'border-blue-500/50 bg-blue-500/10'
                    : 'border-white/10 bg-white/3'
                }`}
              >
                {plan.highlight && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-blue-500 rounded-full text-xs font-medium">
                    Most popular
                  </div>
                )}
                <h3 className="font-semibold mb-1">{plan.name}</h3>
                <div className="flex items-baseline gap-1 mb-1">
                  <span className="text-3xl font-bold">{plan.price}</span>
                  <span className="text-white/40 text-sm">{plan.period}</span>
                </div>
                <div className="border-t border-white/10 my-5" />
                <ul className="space-y-2.5 mb-6">
                  {plan.features.map(f => (
                    <li key={f} className="flex items-center gap-2 text-sm text-white/60">
                      <Check className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" /> {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/auth/register"
                  className={`block text-center py-2.5 rounded-xl text-sm font-medium transition-all ${
                    plan.highlight
                      ? 'bg-blue-500 hover:bg-blue-400 text-white'
                      : 'bg-white/10 hover:bg-white/15 text-white'
                  }`}
                >
                  {plan.cta}
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-4">Ready to automate?</h2>
          <p className="text-white/40 mb-8">Join hundreds of teams saving hours every week with FlowPilot AI.</p>
          <Link
            href="/auth/register"
            className="inline-flex items-center gap-2 px-8 py-3.5 bg-white text-black rounded-xl font-semibold hover:bg-white/90 transition-all hover:scale-105"
          >
            Get started for free <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 px-6">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center">
              <Zap className="w-3 h-3 text-white" />
            </div>
            <span className="text-sm font-medium">FlowPilot AI</span>
          </div>
          <p className="text-xs text-white/30">© 2024 FlowPilot AI. Built for the modern team.</p>
        </div>
      </footer>
    </div>
  );
}
