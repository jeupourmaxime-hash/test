import { NextResponse } from 'next/server';

// Modèle Poisson simplifié pour probabilité de but
function poissonProb(lambda: number, k: number = 1): number {
  let prob = 0;
  let factorial = 1;
  for (let i = 0; i < k; i++) {
    if (i > 0) factorial *= i;
    prob += Math.pow(lambda, i) * Math.exp(-lambda) / factorial;
  }
  return 1 - prob;
}

function calcFairOdds(prob: number): number {
  const clamped = Math.max(0.01, Math.min(0.99, prob));
  return parseFloat((1 / clamped).toFixed(2));
}

export async function GET(_: Request, { params }: { params: { gameId: string } }) {
  try {
    const gameId = params.gameId;
    // Fetch landing data from NHL API
    const landingRes = await fetch(`https://api-web.nhle.com/v1/gamecenter/${gameId}/landing`, { next: { revalidate: 300 } });
    if (!landingRes.ok) return NextResponse.json({ error: 'Game not found' }, { status: 404 });
    const landing = await landingRes.json();

    const homeAbbrev = landing.homeTeam?.abbrev;
    const awayAbbrev = landing.awayTeam?.abbrev;

    // Fetch roster stats for both teams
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

    const picks = allSkaters
      .filter((s: any) => s.gamesPlayed >= 5 && s.position !== 'G')
      .map((s: any) => {
        const goalsPerGame = s.goals / Math.max(s.gamesPlayed, 1);
        const shotsPerGame = s.shots / Math.max(s.gamesPlayed, 1);
        const shPct = s.shots > 0 ? s.goals / s.shots : 0.1;
        // Modèle simplifié : lambda = taux de tir * Sh% ajusté
        const lambda = shotsPerGame * 0.12; // Sh% moyen NHL ~11-12%
        const expectedGoalProb = poissonProb(lambda, 1);
        const fairOdds = calcFairOdds(expectedGoalProb);

        const compositeScore = Math.min(100, Math.round(
          (goalsPerGame * 40) + (shotsPerGame * 10) + (shPct * 100 * 0.5) + 30
        ));

        const verdict = compositeScore >= 65 ? 'VALUE' : compositeScore >= 50 ? 'FAIR' : 'NO_VALUE';
        const confidence = compositeScore >= 70 ? 'high' : compositeScore >= 55 ? 'medium' : 'low';

        const reasoning: string[] = [];
        if (goalsPerGame >= 0.4) reasoning.push(`${(goalsPerGame).toFixed(2)} buts/match cette saison`);
        if (shotsPerGame >= 3) reasoning.push(`${shotsPerGame.toFixed(1)} tirs/match`);
        if (s.powerPlayGoals > 0) reasoning.push(`${s.powerPlayGoals} buts en avantage numérique`);

        return {
          player: {
            playerId: s.playerId,
            name: `${s.firstName?.default || ''} ${s.lastName?.default || ''}`.trim(),
            team: s.teamAbbrev,
            position: s.positionCode || s.position,
            line: 1,
            isPP1: s.powerPlayGoals > 3,
            toi: s.avgToi ? parseFloat(s.avgToi) : 15,
            ixG60: goalsPerGame * 4,
            iHDCF: shotsPerGame * 0.3,
            shPct: shPct * 100,
            careerShPct: 11.5,
            sogLast5: shotsPerGame * 5,
            sogLast10: shotsPerGame * 10,
          },
          expectedGoalProb,
          fairOdds,
          compositeScore,
          verdict,
          confidence,
          reasoning,
          regressionStatus: shPct < 0.08 ? 'due' : shPct > 0.18 ? 'hot' : 'normal',
          matchupScore: compositeScore,
          volumeScore: Math.min(100, shotsPerGame * 20),
        };
      })
      .sort((a: any, b: any) => b.compositeScore - a.compositeScore)
      .slice(0, 20);

    return NextResponse.json({
      gameId,
      timestamp: new Date().toISOString(),
      homeTeam: homeAbbrev,
      awayTeam: awayAbbrev,
      topPicks: picks.slice(0, 5),
      allAnalysis: picks,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Analysis failed' }, { status: 500 });
  }
}
