const LEAGUES = {
  NFL: ['football', 'nfl'],
  NBA: ['basketball', 'nba'],
  MLB: ['baseball', 'mlb'],
  NHL: ['hockey', 'nhl']
};

const LIMIT = 300;

async function getJSON(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`ESPN error: ${response.status}`);
  return response.json();
}

async function buildLeague(code, [sport, league]) {
  const root = `https://site.api.espn.com/apis/site/v2/sports/${sport}/${league}`;

  const data = await getJSON(`${root}/teams?limit=1000`);
  const teams = data.sports?.[0]?.leagues?.[0]?.teams ||
                data.leagues?.[0]?.teams || [];

  const players = new Map();

  for (const item of teams) {
    const team = item.team || item;
    if (!team.id) continue;

    try {
      const roster = await getJSON(`${root}/teams/${team.id}/roster`);

      for (const group of roster.athletes || []) {
        const athletes = Array.isArray(group.items)
          ? group.items
          : [group];

        for (const p of athletes) {
          if (!p.id || !p.fullName) continue;

          const heightMatch = String(p.displayHeight || '')
            .match(/(\d+)-(\d+)/);

          players.set(String(p.id), {
            id: String(p.id),
            name: p.fullName,
            team: team.displayName || team.name || '',
            position: p.position?.abbreviation || '',
            height: heightMatch
              ? Number(heightMatch[1]) * 12 + Number(heightMatch[2])
              : null,
            jersey: Number(p.jersey) || null,
            era: '2020s',
            college: p.college?.name || ''
          });
        }
      }
    } catch (error) {
      console.warn(`Skipped ${team.displayName || team.name}`);
    }
  }

  return [...players.values()].slice(0, LIMIT);
}

export async function generatePlayers() {
  const result = {};

  for (const [code, config] of Object.entries(LEAGUES)) {
    console.log(`Building ${code}...`);
    result[code] = await buildLeague(code, config);
    console.log(`${code}: ${result[code].length} players`);
  }

  return result;
}
