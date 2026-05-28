import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/providers';
import { Toaster } from 'react-hot-toast';

const inter = Inter({ subsets: ['latin'], variable: '--font-geist-sans' });

export const metadata: Metadata = {
  title: 'FlowPilot AI — Intelligent Business Automation',
  description: 'Automate your business workflows with AI-powered intelligence. Connect apps, build automations, and let AI handle the rest.',
  keywords: ['automation', 'AI', 'workflow', 'business process', 'no-code'],
  openGraph: {
    title: 'FlowPilot AI',
    description: 'AI-powered workflow automation platform',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <Providers>
          {children}
          <Toaster
            position="bottom-right"
            toastOptions={{
              className: 'dark:bg-zinc-800 dark:text-white dark:border-zinc-700',
              duration: 4000,
              style: {
                background: 'hsl(var(--card))',
                color: 'hsl(var(--card-foreground))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '0.5rem',
                fontSize: '0.875rem',
              },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}
