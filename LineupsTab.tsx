import { NextRequest, NextResponse } from 'next/server';
import { createServiceClient } from '@/lib/supabase';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const home = searchParams.get('home');
  const away = searchParams.get('away');
  if (!home || !away) return NextResponse.json({ available: false, entries: [], bookmakers: [] });

  try {
    const supabase = createServiceClient();
    const since = new Date(Date.now() - 12 * 3600 * 1000).toISOString();
    const { data, error } = await supabase
      .from('betclic_entries')
      .select('*')
      .ilike('home_team', `%${home}%`)
      .ilike('away_team', `%${away}%`)
      .gte('scraped_at', since)
      .order('scraped_at', { ascending: false });

    if (error || !data || data.length === 0) {
      return NextResponse.json({ available: false, entries: [], bookmakers: [], message: 'Aucune cote disponible. Lancez: npm run scrape:betclic' });
    }

    const bookmakers = [...new Set(data.map((r: any) => r.bookmaker))];
    const age = data[0]?.scraped_at ? `Scrapé il y a ${Math.round((Date.now() - new Date(data[0].scraped_at).getTime()) / 60000)} min` : null;

    return NextResponse.json({
      available: true,
      entries: data.map((r: any) => ({
        playerName: r.player_name, bookmaker: r.bookmaker,
        odds: r.odds, marketType: r.market_type,
        threshold: r.threshold, eventUrl: r.event_url,
      })),
      bookmakers, age,
    });
  } catch {
    return NextResponse.json({ available: false, entries: [], bookmakers: [] }, { status: 500 });
  }
}
