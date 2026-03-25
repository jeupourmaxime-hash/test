import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const home = searchParams.get('home');
  const away = searchParams.get('away');
  if (!home || !away) return NextResponse.json({ available: false, entries: [], message: 'home/away requis' });

  try {
    const supabase = createServiceClient();
    const since = new Date(Date.now() - 12 * 3600 * 1000).toISOString();
    const { data, error } = await supabase
      .from('maxicotes_entries')
      .select('*')
      .ilike('home_team', `%${home}%`)
      .ilike('away_team', `%${away}%`)
      .gte('scraped_at', since)
      .order('scraped_at', { ascending: false });

    if (error || !data || data.length === 0) {
      return NextResponse.json({ available: false, entries: [], message: 'Aucune cote disponible. Lancez: npm run scrape:maxicotes' });
    }

    const grouped: Record<string, { bookmaker: string; odds: number }[]> = {};
    for (const row of data) {
      if (!grouped[row.player_name]) grouped[row.player_name] = [];
      grouped[row.player_name].push({ bookmaker: row.bookmaker, odds: row.odds });
    }
    const entries = Object.entries(grouped).map(([playerName, bookmakerOdds]) => ({ playerName, bookmakerOdds }));
    const age = data[0]?.scraped_at ? `${Math.round((Date.now() - new Date(data[0].scraped_at).getTime()) / 60000)} min` : null;

    return NextResponse.json({ available: true, entries, age: age ? `Scrapé il y a ${age}` : null });
  } catch {
    return NextResponse.json({ available: false, entries: [], message: 'Erreur serveur' }, { status: 500 });
  }
}
