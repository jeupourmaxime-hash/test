'use client';
import { useQuery } from '@tanstack/react-query';
import { Clock, Calendar, TrendingUp } from 'lucide-react';
import { TeamLogo } from '@/components/ui/TeamLogo';
import { Skeleton } from '@/components/ui/Skeleton';
import Link from 'next/link';
import { formatGameTime, formatDate } from '@/lib/utils';
import { NHLGame } from '@/types';

export default function Plan24hPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['schedule'],
    queryFn: () => fetch('/api/nhl/schedule').then(r => r.json()),
    refetchInterval: 60000,
  });

  const games: NHLGame[] = data?.games ?? [];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 page-enter">
      <div className="mb-8">
        <h1 className="font-display font-bold text-3xl text-white mb-1 flex items-center gap-3">
          <Calendar size={28} className="amber-text" /> Plan 24h
        </h1>
        <p className="text-slate-400">Vue chronologique des matchs et picks recommandés</p>
      </div>

      {isLoading ? (
        <div className="space-y-4">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-24" />)}</div>
      ) : games.length === 0 ? (
        <div className="text-center py-16">
          <Calendar size={48} className="text-slate-600 mx-auto mb-4" />
          <p className="text-slate-500">Aucun match dans les prochaines 24h</p>
        </div>
      ) : (
        <div className="relative">
          {/* Timeline */}
          <div className="absolute left-[100px] top-0 bottom-0 w-px bg-gradient-to-b from-[rgba(0,212,255,0.3)] to-transparent" />
          <div className="space-y-4">
            {games.map((game) => (
              <Link key={game.id} href={`/game/${game.id}`}>
                <div className="flex items-center gap-6 group cursor-pointer">
                  <div className="w-24 text-right shrink-0">
                    <span className="font-mono-custom ice-text text-sm font-bold">
                      {formatGameTime(game.startTimeUTC)}
                    </span>
                  </div>
                  <div className="w-3 h-3 rounded-full border-2 border-[rgba(0,212,255,0.5)] bg-[#060B14] relative z-10 shrink-0" />
                  <div className="glass-card p-4 flex-1 hover:border-[rgba(0,212,255,0.3)] transition-all group-hover:scale-[1.01]">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <TeamLogo abbrev={game.awayTeam.abbrev} size={24} />
                          <span className="font-display font-bold text-white text-sm">{game.awayTeam.abbrev}</span>
                        </div>
                        <span className="text-slate-600 text-xs">@</span>
                        <div className="flex items-center gap-2">
                          <TeamLogo abbrev={game.homeTeam.abbrev} size={24} />
                          <span className="font-display font-bold text-white text-sm">{game.homeTeam.abbrev}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <TrendingUp size={14} className="ice-text opacity-0 group-hover:opacity-100 transition-opacity" />
                        <span className="ice-text text-xs opacity-0 group-hover:opacity-100 transition-opacity">Analyser →</span>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
