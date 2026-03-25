'use client';
import { BarChart3, TrendingUp, AlertTriangle } from 'lucide-react';

export default function OddsPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 page-enter">
      <div className="mb-8">
        <h1 className="font-display font-bold text-3xl text-white mb-1 flex items-center gap-3">
          <BarChart3 size={28} className="ice-text" /> Odds Tracker
        </h1>
        <p className="text-slate-400">Suivi des cotes bookmakers FR en temps réel</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {['Buteurs', 'Points', 'Passes'].map(market => (
          <div key={market} className="glass-card p-4 cursor-pointer hover:border-[rgba(0,212,255,0.3)] transition-all">
            <h3 className="font-display font-semibold text-white mb-1">{market}</h3>
            <p className="text-slate-500 text-sm">Marché {market.toLowerCase()}</p>
          </div>
        ))}
      </div>
      <div className="glass-card p-8 text-center">
        <TrendingUp size={48} className="ice-text mx-auto mb-4 opacity-40" />
        <h2 className="font-display font-bold text-xl text-slate-300 mb-2">Cotes agrégées</h2>
        <p className="text-slate-500 mb-4">Lancez le scraping pour alimenter cette page</p>
        <code className="ice-text px-3 py-1.5 rounded-lg bg-[rgba(0,212,255,0.08)] border border-[rgba(0,212,255,0.2)] text-sm">
          npm run scrape:all
        </code>
      </div>
    </div>
  );
}
