import type { Metadata } from 'next';
import './globals.css';
import { Providers } from './providers';
import { Header } from '@/components/layout/Header';
import { BetSlipDrawer } from '@/components/layout/BetSlipDrawer';

export const metadata: Metadata = {
  title: 'NHL Oracle — Analyse Prédictive',
  description: 'Hub d\'analyse prédictive hockey NHL. Cotes, statistiques, buteurs.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body>
        <Providers>
          <Header />
          <main className="min-h-screen pt-16">
            {children}
          </main>
          <BetSlipDrawer />
        </Providers>
      </body>
    </html>
  );
}
