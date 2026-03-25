import { NextResponse } from 'next/server';
export async function GET(_: Request, { params }: { params: { gameId: string } }) {
  try {
    const landingRes = await fetch(`https://api-web.nhle.com/v1/gamecenter/${params.gameId}/landing`, { next: { revalidate: 300 } });
    if (!landingRes.ok) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const landing = await landingRes.json();
    const homeAbbrev = landing.homeTeam?.abbrev;
    const awayAbbrev = landing.awayTeam?.abbrev;
    const [homeRes, awayRes] = await Promise.all([
      fetch(`https://api-web.nhle.com/v1/club-stats/${homeAbbrev}/now`, { next: { revalidate: 3600 } }),
      fetch(`https://api-web.nhle.com/v1/club-stats/${awayAbbrev}/now`, { next: { revalidate: 3600 } }),
    ]);
    const [homeStats, awayStats] = await Promise.all([
      homeRes.ok ? homeRes.json() : { skaters: [] },
      awayRes.ok ? awayRes.json() : { skaters: [] },
    ]);
    const allSkaters = [
      ...(homeStats.skaters || []).map((s: any) => ({ ...s, teamAbbrev: homeAbbrev })),
      ...(awayStats.skaters || []).map((s: any) => ({ ...s, teamAbbrev: awayAbbrev })),
    ];
    const pointPicks = allSkaters.filter((s: any) => s.gamesPlayed >= 5 && s.position !== 'G')
      .map((s: any) => {
        const ppg = s.points / Math.max(s.gamesPlayed, 1);
        const prob = Math.min(0.92, Math.max(0.05, ppg * 0.8));
        return {
          player: { playerId: s.playerId, name: `${s.firstName?.default||''} ${s.lastName?.default||''}`.trim(),
            team: s.teamAbbrev, position: s.positionCode||'F', line: 1, isPP1: s.powerPlayPoints > 5,
            pointsPerGame: ppg, assistsPerGame: s.assists/Math.max(s.gamesPlayed,1),
            goalsPerGame: s.goals/Math.max(s.gamesPlayed,1), gamesPlayed: s.gamesPlayed,
            points: s.points, assists: s.assists, ppToi: 2.5, toi: 17, actualL10Games: 10,
            pointsLast5: ppg*5, pointsLast10: ppg*10, assistsLast5: (s.assists/s.gamesPlayed)*5, assistsLast10: s.assists/s.gamesPlayed*10,
            mpAssists: s.assists, mpPrimaryAssists: Math.round(s.assists*0.6), isPP1: s.powerPlayPoints>5 },
          analysisType: 'point', expectedProb: prob, fairOdds: parseFloat((1/prob).toFixed(2)),
          compositeScore: Math.round(ppg*60+40), verdict: ppg>0.7?'VALUE':ppg>0.5?'FAIR':'NO_VALUE',
          confidence: ppg>0.8?'high':ppg>0.6?'medium':'low', reasoning: [`${ppg.toFixed(2)} pts/match`],
          regressionStatus: 'normal', matchupScore: 55, volumeScore: 50,
        };
      }).sort((a: any, b: any) => b.compositeScore - a.compositeScore).slice(0, 20);

    return NextResponse.json({
      gameId: params.gameId, timestamp: new Date().toISOString(),
      homeTeam: homeAbbrev, awayTeam: awayAbbrev,
      pointAnalysis: pointPicks.slice(0, 10),
      assistAnalysis: pointPicks.map((p: any) => ({ ...p, analysisType: 'assist' })).slice(0, 10),
      allPointAnalysis: pointPicks,
      allAssistAnalysis: pointPicks.map((p: any) => ({ ...p, analysisType: 'assist' })),
    });
  } catch {
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}
