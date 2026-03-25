'use client';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { formatGameTime, formatDate, getGameStateLabel, getGameStateColor, cn } from '@/lib/utils';
import { TeamLogo } from '@/components/ui/TeamLogo';
import { Skeleton } from '@/components/ui/Skeleton';
import { NHLGame } from '@/types';
import { Calendar, Zap, Users, Clock, ChevronRight } from 'lucide-react';

function GameCard({ game }: { game: NHLGame }) {
  const isLive = game.gameState === 'LIVE' || game.gameState === 'CRIT';
  const isFinal = game.gameState === 'FINAL' || game.gameState === 'OFF';
  const isFuture = game.gameState === 'FUT' || game.gameState === 'PRE';

  return (
    <Link href={`/game/${game.id}`}>
      <div className={cn(
        'glass-card p-4 cursor-pointer transition-all duration-300 hover:scale-[1.02] group relative overflow-hidden',
        isLive && 'border-green-500/30 ice-glow'
      )}>
        {isLive && (
          <div className="absolute top-3 right-3 flex items-center gap-1.5">
            <div className="live-dot" />
            <span className="text-green-400 text-xs font-mono-custom font-bold">LIVE</span>
          </div>
        )}

        <div className="flex items-center justify-between gap-3">
          {/* Away team */}
          <div className="flex flex-col items-center gap-2 flex-1">
            <TeamLogo abbrev={game.awayTeam.abbrev} size={48} />
            <span className="font-display font-bold text-white text-sm">{game.awayTeam.abbrev}</span>
            {(isLive || isFinal) && (
              <span className="font-mono-custom font-bold text-2xl text-white">{game.awayTeam.score ?? 0}</span>
            )}
          </div>

          {/* Center */}
          <div className="flex flex-col items-center gap-1 px-3">
            {isFuture ? (
              <>
                <div className="flex items-center gap-1 text-slate-400">
                  <Clock size={12} />
                  <span className="font-mono-custom text-sm font-medium ice-text">
                    {formatGameTime(game.startTimeUTC)}
                  </span>
                </div>
                <span className="text-slate-600 text-xs">À venir</span>
              </>
            ) : (
              <>
                <span className="text-slate-400 text-lg font-bold">—</span>
                <span className={cn('text-xs font-medium', getGameStateColor(game.gameState))}>
                  {getGameStateLabel(game.gameState)}
                </span>
              </>
            )}
          </div>

          {/* Home team */}
          <div className="flex flex-col items-center gap-2 flex-1">
            <TeamLogo abbrev={game.homeTeam.abbrev} size={48} />
            <span className="font-display font-bold text-white text-sm">{game.homeTeam.abbrev}</span>
            {(isLive || isFinal) && (
              <span className="font-mono-custom font-bold text-2xl text-white">{game.homeTeam.score ?? 0}</span>
            )}
          </div>
        </div>

        {game.venue && (
          <p className="text-center text-slate-600 text-xs mt-3">📍 {game.venue.default}</p>
        )}

        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-[rgba(0,212,255,0.3)] to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>
    </Link>
  );
}

export default function DashboardPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['schedule'],
    queryFn: () => fetch('/api/nhl/schedule').then(r => r.json()),
    refetchInterval: 30000,
  });

  const games: NHLGame[] = data?.games ?? [];
  const liveGames = games.filter(g => g.gameState === 'LIVE' || g.gameState === 'CRIT');
  const futureGames = games.filter(g => g.gameState === 'FUT' || g.gameState === 'PRE');
  const finishedGames = games.filter(g => g.gameState === 'FINAL' || g.gameState === 'OFF');

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 page-enter">
      {/* Hero */}
      <div className="mb-10">
        <div className="flex items-center gap-2 mb-2">
          <div className="live-dot" />
          <span className="text-green-400 text-sm font-mono-custom">Saison 2025-26</span>
        </div>
        <h1 className="font-display font-bold text-4xl md:text-5xl text-white mb-2">
          NHL <span className="ice-text">Oracle</span>
        </h1>
        <p className="text-slate-400 text-lg">Analyse prédictive · Cotes bookmakers · Value bets</p>
      </div>

      {/* Stats globales */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-10">
        {[
          { label: 'Matchs ce soir', value: games.length.toString(), icon: Calendar, color: 'ice-text' },
          { label: 'En direct', value: liveGames.length.toString(), icon: Zap, color: 'text-green-400' },
          { label: 'Joueurs analysés', value: '900+', icon: Users, color: 'amber-text' },
          { label: 'Mise à jour', value: 'Temps réel', icon: Clock, color: 'ice-text' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="glass-card p-4">
            <div className="flex items-center gap-2 mb-1">
              <Icon size={14} className={color} />
              <span className="text-slate-500 text-xs">{label}</span>
            </div>
            <p className={cn('font-display font-bold text-xl', color)}>{value}</p>
          </div>
        ))}
      </div>

      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-40" />)}
        </div>
      )}

      {!isLoading && games.length === 0 && (
        <div className="text-center py-20">
          <div className="w-20 h-20 rounded-2xl mx-auto mb-4 flex items-center justify-center"
            style={{ background: 'rgba(0,212,255,0.05)', border: '1px solid rgba(0,212,255,0.1)' }}>
            <Calendar size={36} className="text-slate-600" />
          </div>
          <h2 className="font-display font-bold text-2xl text-slate-400 mb-2">Aucun match ce soir</h2>
          <p className="text-slate-600">Consultez le planning de la semaine prochaine</p>
        </div>
      )}

      {liveGames.length > 0 && (
        <section className="mb-8">
          <h2 className="font-display font-semibold text-lg text-green-400 mb-4 flex items-center gap-2">
            <div className="live-dot" /> Matchs en direct
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {liveGames.map(g => <GameCard key={g.id} game={g} />)}
          </div>
        </section>
      )}

      {futureGames.length > 0 && (
        <section className="mb-8">
          <h2 className="font-display font-semibold text-lg text-white mb-1 flex items-center gap-2">
            <Clock size={16} className="ice-text" /> Matchs à venir
          </h2>
          {data?.date && (
            <p className="text-slate-500 text-sm mb-4 capitalize">{formatDate(futureGames[0]?.startTimeUTC)}</p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {futureGames.map(g => <GameCard key={g.id} game={g} />)}
          </div>
        </section>
      )}

      {finishedGames.length > 0 && (
        <section>
          <h2 className="font-display font-semibold text-lg text-slate-500 mb-4">Résultats du jour</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {finishedGames.map(g => <GameCard key={g.id} game={g} />)}
          </div>
        </section>
      )}
    </div>
  );
}
