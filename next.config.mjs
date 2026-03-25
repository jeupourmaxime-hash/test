'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { TeamLogo } from '@/components/ui/TeamLogo';
import { Skeleton } from '@/components/ui/Skeleton';
import { Users, Search, Filter } from 'lucide-react';

export default function PlayersPage() {
  const [search, setSearch] = useState('');
  const [teamFilter, setTeamFilter] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['standings'],
    queryFn: () => fetch('/api/nhl/standings').then(r => r.json()),
    staleTime: 3600000,
  });

  const teams = data?.standings?.map((s: any) => s.teamAbbrev?.default).filter(Boolean) ?? [];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 page-enter">
      <div className="mb-8">
        <h1 className="font-display font-bold text-3xl text-white mb-1 flex items-center gap-3">
          <Users size={28} className="ice-text" /> Player Props
        </h1>
        <p className="text-slate-400">Analyse individuelle des joueurs et cotes bookmakers</p>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-6 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Rechercher un joueur..."
            className="w-full bg-[rgba(255,255,255,0.05)] border border-white/10 rounded-lg pl-9 pr-3 py-2 text-white text-sm focus:outline-none focus:border-[rgba(0,212,255,0.4)] placeholder:text-slate-600" />
        </div>
        <select value={teamFilter} onChange={e => setTeamFilter(e.target.value)}
          className="bg-[rgba(255,255,255,0.05)] border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[rgba(0,212,255,0.4)]">
          <option value="">Toutes les équipes</option>
          {teams.map((t: string) => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      <div className="glass-card p-8 text-center">
        <Users size={48} className="ice-text mx-auto mb-4 opacity-40" />
        <h2 className="font-display font-bold text-xl text-slate-300 mb-2">Stats joueurs</h2>
        <p className="text-slate-500 mb-2">Sélectionnez un match depuis le Dashboard pour voir les Player Props</p>
        <p className="text-slate-600 text-sm">Les statistiques individuelles sont disponibles dans l'onglet Buteurs de chaque match</p>
      </div>
    </div>
  );
}
