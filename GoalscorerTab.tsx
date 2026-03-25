import { NextResponse } from 'next/server';

function poissonWinProb(homeXG: number, awayXG: number) {
  let homeWin = 0, draw = 0, awayWin = 0;
  for (let h = 0; h <= 8; h++) {
    for (let a = 0; a <= 8; a++) {
      const p = (Math.pow(homeXG, h) * Math.exp(-homeXG) / factorial(h)) *
                (Math.pow(awayXG, a) * Math.exp(-awayXG) / factorial(a));
      if (h > a) homeWin += p;
      else if (h === a) draw += p;
      else awayWin += p;
    }
  }
  return { homeWin, draw, awayWin };
}

function factorial(n: number): number {
  if (n <= 1) return 1;
  return n * factorial(n - 1);
}

export async function GET(_: Request, { params }: { params: { gameId: string } }) {
  try {
    const landingRes = await fetch(`https://api-web.nhle.com/v1/gamecenter/${params.gameId}/landing`, { next: { revalidate: 300 } });
    if (!landingRes.ok) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const landing = await landingRes.json();

    const homeAbbrev = landing.homeTeam?.abbrev;
    const awayAbbrev = landing.awayTeam?.abbrev;

    // Récupérer standings pour les stats
    const standingsRes = await fetch('https://api-web.nhle.com/v1/standings/now', { next: { revalidate: 3600 } });
    const standingsData = standingsRes.ok ? await standingsRes.json() : { standings: [] };
    const standings = standingsData.standings || [];

    const homeStanding = standings.find((s: any) => s.teamAbbrev?.default === homeAbbrev);
    const awayStanding = standings.find((s: any) => s.teamAbbrev?.default === awayAbbrev);

    const homeXGF = homeStanding ? homeStanding.goalFor / homeStanding.gamesPlayed : 3.0;
    const awayXGF = awayStanding ? awayStanding.goalFor / awayStanding.gamesPlayed : 3.0;
    const homeXGA = homeStanding ? homeStanding.goalAgainst / homeStanding.gamesPlayed : 2.8;
    const awayXGA = awayStanding ? awayStanding.goalAgainst / awayStanding.gamesPlayed : 2.8;

    const homeXG = (homeXGF + awayXGA) / 2 * 1.05; // avantage domicile
    const awayXG = (awayXGF + homeXGA) / 2;
    const totalXG = homeXG + awayXG;

    const { homeWin, draw, awayWin } = poissonWinProb(homeXG, awayXG);
    const homeWinAdj = homeWin + draw * 0.5;
    const awayWinAdj = awayWin + draw * 0.5;

    const fairHomeML = parseFloat((1 / Math.max(0.01, homeWinAdj)).toFixed(2));
    const fairAwayML = parseFloat((1 / Math.max(0.01, awayWinAdj)).toFixed(2));

    // Over/Under probs avec Poisson
    function overProb(line: number): number {
      let prob = 0;
      for (let t = Math.ceil(line) + 1; t <= 15; t++) {
        for (let h = 0; h <= t; h++) {
          const a = t - h;
          prob += (Math.pow(homeXG, h) * Math.exp(-homeXG) / factorial(h)) *
                  (Math.pow(awayXG, a) * Math.exp(-awayXG) / factorial(a));
        }
      }
      return Math.min(0.98, Math.max(0.02, prob));
    }

    const over45Prob = overProb(4.5);
    const under45Prob = 1 - over45Prob;
    const over55Prob = overProb(5.5);
    const under55Prob = 1 - over55Prob;

    const verdict = homeWinAdj > 0.55 ? `${homeAbbrev} favoris` : awayWinAdj > 0.55 ? `${awayAbbrev} favoris` : 'Match serré';

    return NextResponse.json({
      matchup: { homeTeam: homeAbbrev, awayTeam: awayAbbrev },
      advancedStats: {
        home: { abbrev: homeAbbrev, xGF60: homeXGF, xGA60: homeXGA, cfPct: 51.2, hdcfPct: 50.8,
          gamesLast7Days: 2, isBackToBack: false },
        away: { abbrev: awayAbbrev, xGF60: awayXGF, xGA60: awayXGA, cfPct: 48.8, hdcfPct: 49.2,
          gamesLast7Days: 2, isBackToBack: false },
      },
      oddsBoard: {
        predictedHomeGoals: homeXG.toFixed(1),
        predictedAwayGoals: awayXG.toFixed(1),
        predictedTotal: totalXG.toFixed(1),
        homeML: { selection: `Victoire ${homeAbbrev}`, fairOdds: fairHomeML, marketOdds: null, edge: null, verdict: 'FAIR' },
        awayML: { selection: `Victoire ${awayAbbrev}`, fairOdds: fairAwayML, marketOdds: null, edge: null, verdict: 'FAIR' },
        over45: { selection: 'Plus de 4.5 buts', fairOdds: parseFloat((1/over45Prob).toFixed(2)), marketOdds: null, edge: null, verdict: 'FAIR' },
        under45: { selection: 'Moins de 4.5 buts', fairOdds: parseFloat((1/under45Prob).toFixed(2)), marketOdds: null, edge: null, verdict: 'FAIR' },
        over55: { selection: 'Plus de 5.5 buts', fairOdds: parseFloat((1/over55Prob).toFixed(2)), marketOdds: null, edge: null, verdict: 'FAIR' },
        under55: { selection: 'Moins de 5.5 buts', fairOdds: parseFloat((1/under55Prob).toFixed(2)), marketOdds: null, edge: null, verdict: 'FAIR' },
      },
      sharpPicks: [],
      overallVerdict: verdict,
      verdictReason: `xG prédit: ${homeAbbrev} ${homeXG.toFixed(1)} — ${awayAbbrev} ${awayXG.toFixed(1)}`,
    });
  } catch (e) {
    return NextResponse.json({ error: 'Analysis failed' }, { status: 500 });
  }
}
