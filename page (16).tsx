'use client';
import { useState } from 'react';
import { BarChart3, TrendingUp, AlertTriangle } from 'lucide-react';

export default function BacktestPage() {
  const [strategy, setStrategy] = useState('goalscorer-value');
  const [bankroll, setBankroll] = useState(100);
  const [stake, setStake] = useState(5);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 page-enter">
      <div className="mb-8">
        <h1 className="font-display font-bold text-3xl text-white mb-1 flex items-center gap-3">
          <BarChart3 size={28} className="ice-text" /> Backtest
        </h1>
        <p className="text-slate-400">Analysez les performances historiques de nos algorithmes</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass-card p-5 space-y-4">
          <h2 className="font-display font-semibold text-white">Paramètres</h2>
          <div>
            <label className="text-slate-400 text-sm mb-1 block">Stratégie</label>
            <select value={strategy} onChange={e => setStrategy(e.target.value)}
              className="w-full bg-[rgba(255,255,255,0.05)] border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[rgba(0,212,255,0.4)]">
              <option value="goalscorer-value">Buteurs VALUE</option>
              <option value="points-value">Points VALUE</option>
              <option value="all-value">Tous VALUE bets</option>
            </select>
          </div>
          <div>
            <label className="text-slate-400 text-sm mb-1 block">Bankroll initiale (€)</label>
            <input type="number" value={bankroll} onChange={e => setBankroll(Number(e.target.value))}
              className="w-full bg-[rgba(255,255,255,0.05)] border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[rgba(0,212,255,0.4)]" />
          </div>
          <div>
            <label className="text-slate-400 text-sm mb-1 block">Mise par pari (€)</label>
            <input type="number" value={stake} onChange={e => setStake(Number(e.target.value))}
              className="w-full bg-[rgba(255,255,255,0.05)] border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[rgba(0,212,255,0.4)]" />
          </div>
          <button className="w-full py-2.5 rounded-xl font-medium text-black font-display"
            style={{ background: 'linear-gradient(135deg, #00D4FF, #0099b8)' }}>
            Lancer le backtest
          </button>
        </div>
        <div className="lg:col-span-2 glass-card p-6 flex flex-col items-center justify-center text-center py-16">
          <AlertTriangle size={40} className="amber-text mb-4 opacity-50" />
          <h2 className="font-display font-bold text-xl text-slate-300 mb-2">Données historiques</h2>
          <p className="text-slate-500 mb-2">Alimentez la table <code className="ice-text">backtest_results</code> dans Supabase</p>
          <p className="text-slate-600 text-sm">Les résultats seront affichés ici automatiquement</p>
        </div>
      </div>
    </div>
  );
}
