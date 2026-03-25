import { NextResponse } from 'next/server';
import { fetchScheduleNow } from '@/lib/nhl-api';

export async function GET() {
  try {
    const data = await fetchScheduleNow();
    const today = data.gameWeek?.[0]?.games ?? data.games ?? [];
    return NextResponse.json({ games: today, date: data.gameWeek?.[0]?.date });
  } catch (e) {
    return NextResponse.json({ error: 'Failed to fetch schedule', games: [] }, { status: 500 });
  }
}
