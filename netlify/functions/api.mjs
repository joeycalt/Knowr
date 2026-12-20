import crypto from 'node:crypto';
import { LEGENDS } from './legends.mjs';

const LEAGUES = {
  NFL: { sport: 'football', league: 'nfl' },
  NBA: { sport: 'basketball', league: 'nba' },
  MLB: { sport: 'baseball', league: 'mlb' },
  NHL: { sport: 'hockey', league: 'nhl' }
};

const MAX_GUESSES = 6;
const cache = new Map();
const TTL = 6 * 60 * 60 * 1000;

const norm = s =>
  String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');

function etDay() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/New_York',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date());
}

function parseHeight(v) {
  if (typeof v === 'number') return v;
  const m = String(v || '').match(/(\d+)\s*[-']\s*(\d+)/);
  return m ? Number(m[1]) * 12 + Number(m[2]) : null;
}

function normalizeESPN(p, team) {
  return {
    id: String(p.id || p.uid || norm(p.fullName)),
    name: p.fullName || p.displayName || p.name || '',
    team,
    position: p.position?.abbreviation || p.position?.name || p.position || '',
    height: parseHeight(p.displayHeight || p.height),
    jersey: p.jersey ? Number(p.jersey) : null,
    era: '2020s',
    college: p.college?.name || p.college || '',
    source: 'ESPN'
  };
}

async function espn(url) {
  const hit = cache.get(url);
  if (hit && Date.now() - hit.at < TTL) return hit.data;

  const r = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 KNOWR/1.0' },
    signal: AbortSignal.timeout(7000)
  });

  if (!r.ok) throw Error(`ESPN ${r.status}`);

  const d = await r.json();
  cache.set(url, { at: Date.now(), data: d });
  return d;
}

function legendPool(code) {
  return LEGENDS[code].map((p, i) => ({
    id: `legend-${code}-${i}`,
    name: p[0],
    team: p[1],
    position: p[2],
    height: p[3],
    jersey: p[4],
    era: p[5],
    college: p[6],
    source: 'Historical starter'
  }));
}

/*
 * Curated active-player list.
 * Only players on this list can enter the active pool.
 * Historical players from legends.mjs remain included.
 */

const POPULAR_PLAYERS = {
  NFL: [
    'Patrick Mahomes',
    'Josh Allen',
    'Lamar Jackson',
    'Joe Burrow',
    'Jalen Hurts',
    'Justin Herbert',
    'Dak Prescott',
    'Jared Goff',
    'Brock Purdy',
    'Matthew Stafford',
    'Aaron Rodgers',
    'Russell Wilson',
    'Caleb Williams',
    'Jayden Daniels',
    'Drake Maye',
    'C.J. Stroud',
    'Tua Tagovailoa',
    'Trevor Lawrence',
    'Derrick Henry',
    'Saquon Barkley',
    'Christian McCaffrey',
    'Josh Jacobs',
    'Jonathan Taylor',
    'Bijan Robinson',
    'Jahmyr Gibbs',
    'Nick Chubb',
    'Alvin Kamara',
    'Travis Kelce',
    'George Kittle',
    'Mark Andrews',
    'Sam LaPorta',
    'T.J. Hockenson',
    'Tyreek Hill',
    'Justin Jefferson',
    "Ja'Marr Chase",
    'CeeDee Lamb',
    'A.J. Brown',
    'Amon-Ra St. Brown',
    'Mike Evans',
    'Davante Adams',
    'DK Metcalf',
    'Puka Nacua',
    'Nico Collins',
    'Garrett Wilson',
    'Deebo Samuel',
    'Terry McLaurin',
    'Myles Garrett',
    'T.J. Watt',
    'Micah Parsons',
    'Chris Jones',
    'Nick Bosa',
    'Maxx Crosby',
    'Sauce Gardner',
    'Patrick Surtain II',
    'Fred Warner',
    'Roquan Smith',
    'Travis Hunter'
  ],

  NBA: [
    'LeBron James',
    'Stephen Curry',
    'Kevin Durant',
    'Giannis Antetokounmpo',
    'Nikola Jokic',
    'Luka Doncic',
    'Jayson Tatum',
    'Joel Embiid',
    'Shai Gilgeous-Alexander',
    'Anthony Edwards',
    'Victor Wembanyama',
    'Donovan Mitchell',
    'Devin Booker',
    'Ja Morant',
    'Trae Young',
    'Tyrese Haliburton',
    'Damian Lillard',
    'Kyrie Irving',
    'Jimmy Butler',
    'Jaylen Brown',
    'Anthony Davis',
    'Kawhi Leonard',
    'Paul George',
    'James Harden',
    'Karl-Anthony Towns',
    'Bam Adebayo',
    'Jalen Brunson',
    'DeMar DeRozan',
    'Zion Williamson',
    'Paolo Banchero',
    'Cade Cunningham',
    'Tyrese Maxey',
    'Scottie Barnes',
    'Chet Holmgren',
    'Evan Mobley',
    'Jamal Murray',
    'Klay Thompson',
    'Draymond Green',
    'Russell Westbrook',
    'Derrick Rose',
    'Chris Paul'
  ],

  MLB: [
    'Shohei Ohtani',
    'Aaron Judge',
    'Mookie Betts',
    'Mike Trout',
    'Bryce Harper',
    'Juan Soto',
    'Ronald Acuna Jr.',
    'Freddie Freeman',
    'Manny Machado',
    'Fernando Tatis Jr.',
    'Vladimir Guerrero Jr.',
    'Jose Ramirez',
    'Corey Seager',
    'Francisco Lindor',
    'Bobby Witt Jr.',
    'Gunnar Henderson',
    'Julio Rodriguez',
    'Yordan Alvarez',
    'Kyle Tucker',
    'Rafael Devers',
    'Pete Alonso',
    'Paul Goldschmidt',
    'Trea Turner',
    'Cody Bellinger',
    'Alex Bregman',
    'Bo Bichette',
    'Adley Rutschman',
    'Cal Raleigh',
    'Gerrit Cole',
    'Zack Wheeler',
    'Jacob deGrom',
    'Max Scherzer',
    'Justin Verlander',
    'Corbin Burnes',
    'Tarik Skubal',
    'Chris Sale',
    'Logan Webb',
    'Spencer Strider',
    'Paul Skenes',
    'Yoshinobu Yamamoto',
    'Clayton Kershaw'
  ],

  NHL: [
    'Connor McDavid',
    'Nathan MacKinnon',
    'Sidney Crosby',
    'Alex Ovechkin',
    'Auston Matthews',
    'Leon Draisaitl',
    'Nikita Kucherov',
    'David Pastrnak',
    'Mikko Rantanen',
    'Kirill Kaprizov',
    'Jack Hughes',
    'Cale Makar',
    'Artemi Panarin',
    'Matthew Tkachuk',
    'Brady Tkachuk',
    'Elias Pettersson',
    'William Nylander',
    'Mitch Marner',
    'Kyle Connor',
    'Jason Robertson',
    'Sebastian Aho',
    'Steven Stamkos',
    'Patrick Kane',
    'Jonathan Toews',
    'Evgeni Malkin',
    'Brad Marchand',
    'Mark Stone',
    'Quinn Hughes',
    'Adam Fox',
    'Victor Hedman',
    'Roman Josi',
    'Charlie McAvoy',
    'Rasmus Dahlin',
    'Igor Shesterkin',
    'Andrei Vasilevskiy',
    'Connor Hellebuyck',
    'Juuse Saros',
    'Carey Price',
    'Marc-Andre Fleury'
  ]
};

async function pool(code) {
  const k = 'pool:' + code;
  const hit = cache.get(k);

  if (hit && Date.now() - hit.at < TTL) return hit.players;

  let live = [];

  try {
    const { sport, league } = LEAGUES[code];
    const root =
      `https://site.api.espn.com/apis/site/v2/sports/${sport}/${league}`;

    const td = await espn(`${root}/teams?limit=1000`);

    const teams =
      td.sports?.[0]?.leagues?.[0]?.teams ||
      td.leagues?.[0]?.teams ||
      [];

    const lists = await Promise.all(
      teams.map(async item => {
        const t = item.team || item;
        if (!t.id) return [];

        try {
          const r = await espn(`${root}/teams/${t.id}/roster`);

          return (r.athletes || [])
            .flatMap(g =>
              (Array.isArray(g.items) ? g.items : [g])
                .map(p =>
                  normalizeESPN(p, t.displayName || t.name || '')
                )
            )
            .filter(p => p.name);
        } catch {
          return [];
        }
      })
    );

    live = lists.flat();
  } catch (e) {
    console.warn('ESPN unavailable', code, e.message);
  }

  const allowed = new Set(
    (POPULAR_PLAYERS[code] || []).map(norm)
  );

  const popularLive = live.filter(p =>
    allowed.has(norm(p.name))
  );

  const map = new Map();

  for (const p of [...legendPool(code), ...popularLive]) {
    map.set(p.id, p);
  }

  const players = [...map.values()]
    .sort((a, b) => a.name.localeCompare(b.name));

  cache.set(k, { at: Date.now(), players });

  return players;
}

function targetFor(code, players, day) {
  const secret = process.env.DAILY_SECRET;

  if (!secret) throw Error('DAILY_SECRET is not configured');

  const eligible = players.filter(p =>
    p.name && p.position && p.height && p.era
  );

  const hash = crypto
    .createHmac('sha256', secret)
    .update(`${day}:${code}`)
    .digest();

  return eligible.length
    ? eligible[hash.readUInt32BE(0) % eligible.length]
    : null;
}

function clues(g, t) {
  const same = (a, b) => norm(a) === norm(b);

  return [
    {
      label: 'TEAM',
      guess: g.team || '—',
      answer: t.team || '—',
      match: !!(g.team && t.team && same(g.team, t.team))
    },
    {
      label: 'POSITION',
      guess: g.position || '—',
      answer: t.position || '—',
      match: !!(g.position && t.position && same(g.position, t.position))
    },
    {
      label: 'HEIGHT',
      guess: g.height
        ? `${Math.floor(g.height / 12)}′${g.height % 12}″`
        : '—',
      answer: t.height
        ? `${Math.floor(t.height / 12)}′${t.height % 12}″`
        : '—',
      match: !!(g.height && t.height && g.height === t.height)
    },
    {
      label: 'ERA',
      guess: g.era || '—',
      answer: t.era || '—',
      match: !!(g.era && t.era && g.era === t.era)
    },
    {
      label: 'COLLEGE',
      guess: g.college || '—',
      answer: t.college || '—',
      match: !!(g.college && t.college && same(g.college, t.college))
    }
  ];
}

function makeResult(guess, target) {
  return {
    won: guess.id === target.id,
    answer: {
      name: target.name,
      team: target.team,
      position: target.position,
      era: target.era
    },
    clues: clues(guess, target)
  };
}

function response(status, obj) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'access-control-allow-origin': '*'
    }
  });
}

async function db(method, path, body) {
  const url = process.env.SUPABASE_URL?.replace(/\/+$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw Error('Supabase environment variables are missing');
  }

  const r = await fetch(`${url}/rest/v1/${path}`, {
    method,
    headers: {
      apikey: key,
      authorization: `Bearer ${key}`,
      'content-type': 'application/json',
      prefer: 'return=representation'
    },
    body: body ? JSON.stringify(body) : undefined
  });

  const txt = await r.text();

  if (!r.ok) {
    throw Error(`Database error: ${txt.slice(0, 300)}`);
  }

  return txt ? JSON.parse(txt) : [];
}

async function getDailyGuesses(code, id, day) {
  return db(
    'GET',
    `daily_guesses?select=id,guess_id,is_correct,created_at&puzzle_date=eq.${day}&league=eq.${code}&player_id=eq.${id}&order=created_at.asc`
  );
}

function buildHistory(rows, players, target) {
  return rows.map((row, index) => {
    const guess = players.find(p => p.id === row.guess_id);

    if (!guess) return null;

    return {
      attempt: index + 1,
      guess: guess.name,
      guessId: guess.id,
      ...makeResult(guess, target)
    };
  }).filter(Boolean);
}

export default async req => {
  try {
    const u = new URL(req.url);

    const path =
      u.searchParams.get('route') ||
      u.pathname
        .replace(/^\/\.netlify\/functions\/api\/?/, '')
        .replace(/^\/api\/?/, '');

    if (req.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: {
          'access-control-allow-origin': '*',
          'access-control-allow-methods': 'GET,POST,OPTIONS',
          'access-control-allow-headers': 'content-type'
        }
      });
    }

    if (req.method === 'GET' && path === 'health') {
      return response(200, {
        ok: true,
        brand: 'KNOWR',
        leagues: Object.keys(LEAGUES),
        dayET: etDay()
      });
    }

    if (req.method === 'GET' && path === 'players') {
      const code = (u.searchParams.get('league') || '').toUpperCase();

      if (!LEAGUES[code]) {
        return response(400, {
          error: 'Choose NFL, NBA, MLB or NHL.'
        });
      }

      const players = await pool(code);
      const q = norm(u.searchParams.get('q') || '');

      const list = q
        ? players.filter(p =>
            norm(`${p.name} ${p.team} ${p.position} ${p.college}`).includes(q)
          )
        : players;

      return response(200, {
        league: code,
        count: list.length,
        players: list.slice(0, 100),
        source: 'Curated active players plus historical players',
        warning: 'Historical coverage is a starter set, not a complete archive.'
      });
    }

    if (req.method === 'GET' && path === 'state') {
      const code = (u.searchParams.get('league') || '').toUpperCase();
      const id = u.searchParams.get('playerId') || '';

      if (!LEAGUES[code] || !/^[a-f0-9-]{36}$/i.test(id)) {
        return response(400, {
          error: 'Invalid league or player ID.'
        });
      }

      const day = etDay();
      const rows = await getDailyGuesses(code, id, day);

      const players = await pool(code);
      const target = targetFor(code, players, day);

      if (!target) {
        return response(503, {
          error: 'Mystery player unavailable.'
        });
      }

      const guesses = buildHistory(rows, players, target);
      const won = guesses.some(g => g.won);
      const complete = won || guesses.length >= MAX_GUESSES;

      return response(200, {
        league: code,
        dayET: day,
        maxGuesses: MAX_GUESSES,
        attemptsUsed: guesses.length,
        attemptsRemaining: Math.max(0, MAX_GUESSES - guesses.length),
        complete,
        won,
        guesses,
        used: complete,
        guess: guesses.length ? guesses[guesses.length - 1].guess : null,
        result: guesses.length ? guesses[guesses.length - 1] : null,
        answer: complete ? target.name : null
      });
    }

    if (req.method === 'POST' && path === 'guess') {
      const b = await req.json();

      const code = String(b.league || '').toUpperCase();
      const id = String(b.playerId || '');
      const guessId = String(b.guessId || '');

      if (
        !LEAGUES[code] ||
        !/^[a-f0-9-]{36}$/i.test(id) ||
        !guessId
      ) {
        return response(400, { error: 'Invalid guess.' });
      }

      const day = etDay();
      const rows = await getDailyGuesses(code, id, day);
      const players = await pool(code);
      const target = targetFor(code, players, day);

      if (!target) {
        return response(503, {
          error: 'No eligible mystery player is available. Try later.'
        });
      }

      const previousGuesses = buildHistory(rows, players, target);
      const alreadyWon = previousGuesses.some(g => g.won);

      if (alreadyWon || rows.length >= MAX_GUESSES) {
        return response(409, {
          error: 'You have finished today’s game for this sport.',
          complete: true,
          attemptsUsed: rows.length,
          attemptsRemaining: 0,
          answer: target.name
        });
      }

      if (rows.some(row => row.guess_id === guessId)) {
        return response(409, {
          error: 'You already guessed that player. Try someone else.'
        });
      }

      const guess = players.find(p => p.id === guessId);

      if (!guess) {
        return response(400, {
          error: 'Select a player from the suggestions.'
        });
      }

      const result = makeResult(guess, target);
      const attempt = rows.length + 1;

      await db('POST', 'daily_guesses', {
        puzzle_date: day,
        league: code,
        player_id: id,
        guess_id: guessId,
        is_correct: result.won
      });

      const attemptsRemaining = MAX_GUESSES - attempt;
      const complete = result.won || attemptsRemaining === 0;

      return response(200, {
        ...result,
        attempt,
        maxGuesses: MAX_GUESSES,
        attemptsUsed: attempt,
        attemptsRemaining,
        complete,
        won: result.won,
        used: complete,
        answer: complete ? target.name : null,
        dayET: day
      });
    }

    return response(404, { error: 'Not found' });

  } catch (e) {
    console.error(e);

    return response(500, {
      error: process.env.CONTEXT === 'production'
        ? 'Something went wrong. Please try again.'
        : e.message
    });
  }
};
